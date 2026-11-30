const bcrypt = require("bcryptjs");
const pool = require("../model/db");
const { generateOtp } = require("../utils/generateOtp");
const { sendEmail } = require("../utils/sendEmail");

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 5;
const MAX_OTP_ATTEMPTS = 5;
const AUTHORIZATION_LIFETIME_MS = 5 * 60 * 1000;

let verificationTableReady;

const ensureVerificationTable = () => {
  if (!verificationTableReady) {
    verificationTableReady = pool
      .query(
        `CREATE TABLE IF NOT EXISTS password_change_verifications (
           user_id TEXT PRIMARY KEY,
           otp_hash TEXT,
           otp_expires_at TIMESTAMPTZ,
           otp_attempts INTEGER NOT NULL DEFAULT 0,
           last_sent_at TIMESTAMPTZ,
           send_window_started_at TIMESTAMPTZ,
           send_count INTEGER NOT NULL DEFAULT 0,
           authorized_until TIMESTAMPTZ,
           updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
         )`
      )
      .catch((error) => {
        verificationTableReady = null;
        throw error;
      });
  }

  return verificationTableReady;
};

const secondsUntil = (date, duration, now) =>
  Math.max(1, Math.ceil((date.getTime() + duration - now.getTime()) / 1000));

const rollback = async (client, state) => {
  await client.query("ROLLBACK");
  state.open = false;
};

const requestPasswordChangeCode = async (req, res) => {
  let client;
  const transaction = { open: false };

  try {
    await ensureVerificationTable();

    const accountResult = await pool.query(
      `SELECT email, is_verified
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );
    const account = accountResult.rows[0];

    if (!account) {
      return res.status(404).json({ message: "User not found." });
    }

    if (!account.is_verified) {
      return res.status(403).json({
        message: "Please verify your account email before changing your password.",
      });
    }

    client = await pool.connect();
    await client.query("BEGIN");
    transaction.open = true;

    await client.query(
      `INSERT INTO password_change_verifications (user_id)
       VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING`,
      [String(req.user.id)]
    );

    const verificationResult = await client.query(
      `SELECT last_sent_at, send_window_started_at, send_count
       FROM password_change_verifications
       WHERE user_id = $1
       FOR UPDATE`,
      [String(req.user.id)]
    );
    const verification = verificationResult.rows[0];
    const now = new Date();

    if (verification.last_sent_at) {
      const cooldownRemaining =
        verification.last_sent_at.getTime() +
        RESEND_COOLDOWN_MS -
        now.getTime();

      if (cooldownRemaining > 0) {
        await rollback(client, transaction);
        const retryAfterSeconds = Math.ceil(cooldownRemaining / 1000);
        res.set("Retry-After", String(retryAfterSeconds));
        return res.status(429).json({
          message: "Please wait before requesting another verification code.",
          retryAfterSeconds,
        });
      }
    }

    let sendWindowStartedAt = verification.send_window_started_at;
    let sendCount = verification.send_count;

    if (
      !sendWindowStartedAt ||
      now.getTime() - sendWindowStartedAt.getTime() >= SEND_WINDOW_MS
    ) {
      sendWindowStartedAt = now;
      sendCount = 0;
    }

    if (sendCount >= MAX_SENDS_PER_WINDOW) {
      await rollback(client, transaction);
      const retryAfterSeconds = secondsUntil(
        sendWindowStartedAt,
        SEND_WINDOW_MS,
        now
      );
      res.set("Retry-After", String(retryAfterSeconds));
      return res.status(429).json({
        message: "Too many verification codes requested. Please try again later.",
        retryAfterSeconds,
      });
    }

    const otp = await generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const otpExpiresAt = new Date(now.getTime() + OTP_LIFETIME_MS);

    await client.query(
      `UPDATE password_change_verifications
       SET otp_hash = $1,
           otp_expires_at = $2,
           otp_attempts = 0,
           last_sent_at = $3,
           send_window_started_at = $4,
           send_count = $5,
           authorized_until = NULL,
           updated_at = NOW()
       WHERE user_id = $6`,
      [
        otpHash,
        otpExpiresAt,
        now,
        sendWindowStartedAt,
        sendCount + 1,
        String(req.user.id),
      ]
    );

    await client.query("COMMIT");
    transaction.open = false;
    client.release();
    client = null;

    try {
      const code = otp.replace("thrift-", "");
      await sendEmail(account.email, "Your Thriftify password change code", {
        template: "password-change-verification",
        data: { code },
        text: `Use ${code} to verify your password change. This code expires in 10 minutes. If you did not request this change, ignore this email.`,
      });
    } catch {
      await pool.query(
        `UPDATE password_change_verifications
         SET otp_hash = NULL,
             otp_expires_at = NULL,
             updated_at = NOW()
         WHERE user_id = $1
           AND otp_hash = $2`,
        [String(req.user.id), otpHash]
      );
      console.error("Password change verification email failed.");
      return res.status(500).json({
        message: "Couldn't send a verification code. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "A verification code has been sent to your account email.",
      resendAfterSeconds: RESEND_COOLDOWN_MS / 1000,
    });
  } catch (error) {
    if (client && transaction.open) {
      try {
        await rollback(client, transaction);
      } catch (rollbackError) {
        console.error("Password change request rollback failed:", rollbackError.message);
      }
    }
    console.error("Password change verification request error:", error);
    return res.status(500).json({
      message: "Couldn't send a verification code. Please try again.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};

const verifyPasswordChangeCode = async (req, res) => {
  const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";

  if (!/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      message: "Please enter a valid 6-digit verification code.",
    });
  }

  let client;
  const transaction = { open: false };

  try {
    await ensureVerificationTable();
    client = await pool.connect();
    await client.query("BEGIN");
    transaction.open = true;

    const result = await client.query(
      `SELECT otp_hash, otp_expires_at, otp_attempts
       FROM password_change_verifications
       WHERE user_id = $1
       FOR UPDATE`,
      [String(req.user.id)]
    );
    const verification = result.rows[0];

    if (
      !verification?.otp_hash ||
      !verification.otp_expires_at ||
      verification.otp_expires_at <= new Date()
    ) {
      await rollback(client, transaction);
      return res.status(400).json({
        message: "Verification code has expired or is no longer valid. Request a new one.",
      });
    }

    if (verification.otp_attempts >= MAX_OTP_ATTEMPTS) {
      await client.query(
        `UPDATE password_change_verifications
         SET otp_hash = NULL,
             otp_expires_at = NULL,
             authorized_until = NULL,
             updated_at = NOW()
         WHERE user_id = $1`,
        [String(req.user.id)]
      );
      await client.query("COMMIT");
      transaction.open = false;
      return res.status(429).json({
        message: "Too many incorrect attempts. Request a new verification code.",
      });
    }

    const matches = await bcrypt.compare(`thrift-${otp}`, verification.otp_hash);

    if (!matches) {
      const attempts = verification.otp_attempts + 1;
      await client.query(
        `UPDATE password_change_verifications
         SET otp_attempts = $1,
             otp_hash = CASE WHEN $1 >= $2 THEN NULL ELSE otp_hash END,
             otp_expires_at = CASE WHEN $1 >= $2 THEN NULL ELSE otp_expires_at END,
             updated_at = NOW()
         WHERE user_id = $3`,
        [attempts, MAX_OTP_ATTEMPTS, String(req.user.id)]
      );
      await client.query("COMMIT");
      transaction.open = false;

      if (attempts >= MAX_OTP_ATTEMPTS) {
        return res.status(429).json({
          message: "Too many incorrect attempts. Request a new verification code.",
        });
      }

      return res.status(400).json({ message: "Incorrect verification code." });
    }

    const authorizedUntil = new Date(Date.now() + AUTHORIZATION_LIFETIME_MS);
    await client.query(
      `UPDATE password_change_verifications
       SET otp_hash = NULL,
           otp_expires_at = NULL,
           otp_attempts = 0,
           authorized_until = $1,
           updated_at = NOW()
       WHERE user_id = $2`,
      [authorizedUntil, String(req.user.id)]
    );
    await client.query("COMMIT");
    transaction.open = false;

    return res.status(200).json({
      success: true,
      message: "Email verified. You can now set a new password.",
    });
  } catch (error) {
    if (client && transaction.open) {
      try {
        await rollback(client, transaction);
      } catch (rollbackError) {
        console.error("Password change code verification rollback failed:", rollbackError.message);
      }
    }
    console.error("Password change code verification error:", error);
    return res.status(500).json({
      message: "Couldn't verify the code. Please try again.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};

const changePassword = async (req, res) => {
  const { newPassword, confirmPassword } = req.body || {};

  if (
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    !newPassword ||
    !confirmPassword
  ) {
    return res.status(400).json({
      message: "New password and confirmation are required.",
    });
  }

  if (
    newPassword.length < 8 ||
    Buffer.byteLength(newPassword, "utf8") > 72 ||
    !/[A-Z]/.test(newPassword) ||
    !/\d/.test(newPassword)
  ) {
    return res.status(400).json({
      message:
        "New password must be 8 to 72 bytes and contain an uppercase letter and a number.",
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      message: "New password and confirmation do not match.",
    });
  }

  let client;
  const transaction = { open: false };

  try {
    await ensureVerificationTable();
    client = await pool.connect();
    await client.query("BEGIN");
    transaction.open = true;

    const authorizationResult = await client.query(
      `SELECT authorized_until
       FROM password_change_verifications
       WHERE user_id = $1
       FOR UPDATE`,
      [String(req.user.id)]
    );
    const authorization = authorizationResult.rows[0];

    if (
      !authorization?.authorized_until ||
      authorization.authorized_until <= new Date()
    ) {
      await rollback(client, transaction);
      return res.status(403).json({
        message: "Verify your email before changing your password.",
      });
    }

    const userResult = await client.query(
      `SELECT id, password
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [req.user.id]
    );
    const user = userResult.rows[0];

    if (!user) {
      await rollback(client, transaction);
      return res.status(404).json({ message: "User not found." });
    }

    if (user.password && (await bcrypt.compare(newPassword, user.password))) {
      await rollback(client, transaction);
      return res.status(400).json({
        message: "Choose a new password different from your current password.",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await client.query(
      `UPDATE users
       SET password = $1,
           updated_at = NOW()
       WHERE id = $2`,
      [hashedPassword, user.id]
    );
    await client.query(
      `UPDATE password_change_verifications
       SET authorized_until = NULL,
           updated_at = NOW()
       WHERE user_id = $1`,
      [String(req.user.id)]
    );
    await client.query("COMMIT");
    transaction.open = false;

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    if (client && transaction.open) {
      try {
        await rollback(client, transaction);
      } catch (rollbackError) {
        console.error("Password change rollback failed:", rollbackError.message);
      }
    }
    console.error("Change password error:", error);
    return res.status(500).json({
      message: "Couldn't change your password. Please try again.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};

module.exports = {
  requestPasswordChangeCode,
  verifyPasswordChangeCode,
  changePassword,
};
