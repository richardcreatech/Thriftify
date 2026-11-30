import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../config/api.js";

const initialForm = {
  otp: "",
  newPassword: "",
  confirmPassword: "",
};

function PasswordSecurity() {
  const [step, setStep] = useState("request");
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) {
      return undefined;
    }

    const timer = window.setTimeout(
      () => setCooldownSeconds((seconds) => Math.max(0, seconds - 1)),
      1000
    );

    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  const requestCode = async () => {
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/password/change/request-code`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        if (data.retryAfterSeconds) {
          setCooldownSeconds(data.retryAfterSeconds);
        }
        throw new Error(data.message || "Couldn't send a verification code.");
      }

      setStep("verify");
      setCooldownSeconds(data.resendAfterSeconds || 60);
      setMessage(data.message || "A verification code has been sent to your account email.");
    } catch (requestError) {
      setError(requestError.message || "Couldn't send a verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/password/change/verify-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ otp: form.otp }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Couldn't verify the code.");
      }

      setStep("password");
      setForm((currentForm) => ({ ...currentForm, otp: "" }));
      setMessage(data.message || "Email verified. You can now set a new password.");
    } catch (verificationError) {
      setError(verificationError.message || "Couldn't verify the code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitNewPassword = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (
      form.newPassword.length < 8 ||
      new TextEncoder().encode(form.newPassword).length > 72 ||
      !/[A-Z]/.test(form.newPassword) ||
      !/\d/.test(form.newPassword)
    ) {
      setError(
        "Use at least 8 characters, including an uppercase letter and a number (72-byte maximum)."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/password/change`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403) {
          setStep("request");
          setForm(initialForm);
          setMessage("");
        }
        throw new Error(data.message || "Couldn't change your password.");
      }

      setStep("success");
      setForm(initialForm);
      setMessage(data.message || "Your password has been updated.");
    } catch (submitError) {
      setError(submitError.message || "Couldn't change your password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (event) => {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  };

  const stepIndex = {
    request: 0,
    verify: 1,
    password: 2,
    success: 3,
  }[step];
  const stages = [
    "Email verification",
    "Confirm code",
    "Create password",
    "Complete",
  ];

  return (
    <section className="profile_details_section">
      <header className="profile_section_header">
        <div>
          <h1>Password and security</h1>
          <p>Verify your email to securely change your account password.</p>
        </div>
      </header>

      <ol className="profile_security_steps" aria-label="Password change steps">
        {stages.map((stage, index) => (
          <li
            key={stage}
            className={index === stepIndex ? "is_current" : ""}
            aria-current={index === stepIndex ? "step" : undefined}
          >
            <span>{index + 1}</span>
            {stage}
          </li>
        ))}
      </ol>

      <div className="profile_security_form">
        {step === "request" && (
          <div className="profile_security_stage">
            <h2>Verify your email address</h2>
            <p>
              We&apos;ll email a one-time code to the address on your account.
              You won&apos;t need to enter your current password.
            </p>
            <button
              type="button"
              onClick={requestCode}
              disabled={isSubmitting || cooldownSeconds > 0}
            >
              {isSubmitting
                ? "Sending code..."
                : cooldownSeconds > 0
                  ? `Please wait ${cooldownSeconds}s`
                  : "Change Password"}
            </button>
          </div>
        )}

        {step === "verify" && (
          <form onSubmit={verifyCode}>
            <h2>Confirm your email</h2>
            <p>Enter the 6-digit code we sent to your account email.</p>
            <label htmlFor="password-change-otp">Verification code</label>
            <input
              id="password-change-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={form.otp}
              onChange={(event) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  otp: event.target.value.replace(/\D/g, "").slice(0, 6),
                }))
              }
            />
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Verifying..." : "Verify email"}
            </button>
            <button
              className="profile_security_resend"
              type="button"
              onClick={requestCode}
              disabled={isSubmitting || cooldownSeconds > 0}
            >
              {cooldownSeconds > 0
                ? `Resend code in ${cooldownSeconds}s`
                : "Resend code"}
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={submitNewPassword}>
            <h2>Create a new password</h2>
            <p>Your email is verified. Choose a strong password for your account.</p>
            <label htmlFor="password-change-new">New password</label>
            <div className="profile_security_password_field">
              <input
                id="password-change-new"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={form.newPassword}
                onChange={updateField}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((visible) => !visible)}
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
              >
                {showNewPassword ? "Hide" : "Show"}
              </button>
            </div>
            <label htmlFor="password-change-confirm">Confirm new password</label>
            <div className="profile_security_password_field">
              <input
                id="password-change-confirm"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={form.confirmPassword}
                onChange={updateField}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            <p className="profile_security_hint">
              Use at least 8 characters, including an uppercase letter and a
              number (72-byte maximum).
            </p>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}

        {step === "success" && (
          <div className="profile_security_stage">
            <h2>Password updated</h2>
            <p>Your Thriftify account password has been changed successfully.</p>
          </div>
        )}

        {error && (
          <p className="profile_edit_error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="profile_edit_message" role="status">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}

export default PasswordSecurity;
