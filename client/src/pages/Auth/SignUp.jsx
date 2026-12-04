import { useEffect, useRef, useState } from "react";

const DEV_VERIFICATION_CODE = "123456"; // Temporary mock; replace with backend verification.

const initialForm = {
  email: "",
  password: "",
  confirmPassword: "",
  firstName: "",
  lastName: "",
};

export default function SignUp() {
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState("credentials");
  const [errors, setErrors] = useState({});
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [timerRun, setTimerRun] = useState(0);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (step !== "loading") return undefined;

    const transition = window.setTimeout(() => {
      setStep("verification");
      setCountdown(60);
      setErrors({});
    }, 900);

    return () => window.clearTimeout(transition);
  }, [step]);

  useEffect(() => {
    if (step !== "verification") return undefined;

    const timer = window.setInterval(() => {
      setCountdown((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [step, timerRun]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const handleCredentialsSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const email = form.email.trim();

    if (!email) nextErrors.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.password) nextErrors.password = "Enter a password.";
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setForm((current) => ({ ...current, email }));
      setStep("loading");
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((current) =>
      current.map((currentDigit, currentIndex) =>
        currentIndex === index ? digit : currentDigit,
      ),
    );
    setErrors((current) => ({ ...current, otp: "" }));
    if (digit && index < otpRefs.current.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (event, index) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < otp.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;

    event.preventDefault();
    const nextOtp = Array(6).fill("");
    digits.split("").forEach((digit, index) => {
      nextOtp[index] = digit;
    });
    setOtp(nextOtp);
    setErrors((current) => ({ ...current, otp: "" }));
    otpRefs.current[Math.min(digits.length, 6) - 1]?.focus();
  };

  const handleVerify = (event) => {
    event.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) {
      setErrors((current) => ({ ...current, otp: "Enter all six digits." }));
      return;
    }

    setIsVerifying(true);
    setErrors((current) => ({ ...current, otp: "" }));
    window.setTimeout(() => {
      setIsVerifying(false);
      if (code === DEV_VERIFICATION_CODE) {
        setStep("profile");
      } else {
        setErrors((current) => ({
          ...current,
          otp: "That code is not valid. Please try again.",
        }));
        setOtp(Array(6).fill(""));
        otpRefs.current[0]?.focus();
      }
    }, 650);
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "Enter your first name.";
    if (!form.lastName.trim()) nextErrors.lastName = "Enter your last name.";
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setStep("success");
    }
  };

  const resendCode = () => {
    setOtp(Array(6).fill(""));
    setErrors((current) => ({ ...current, otp: "", resend: "A new demo code is ready." }));
    setCountdown(60);
    setTimerRun((run) => run + 1);
    otpRefs.current[0]?.focus();
  };

  if (step === "loading") {
    return (
      <section className="auth-form signup-flow signup-loading" aria-live="polite">
        <div className="jumping-loader" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h1>Preparing your verification</h1>
        <p>One moment while we get things ready.</p>
      </section>
    );
  }

  if (step === "verification") {
    return (
      <form className="auth-form signup-flow" onSubmit={handleVerify} noValidate>
        <button
          className="signup-back"
          type="button"
          onClick={() => {
            setStep("credentials");
            setOtp(Array(6).fill(""));
            setErrors({});
          }}
        >
          Back
        </button>
        <h1>Verify your email</h1>
        <p className="signup-support">
          Enter the six-digit verification code sent to <strong>{form.email}</strong>.
        </p>
        <p className="signup-demo-note">
          Demo code: <strong>{DEV_VERIFICATION_CODE}</strong>
        </p>
        <div className="otp-inputs" role="group" aria-label="Six-digit verification code">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                otpRefs.current[index] = element;
              }}
              aria-label={`Verification digit ${index + 1}`}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              inputMode="numeric"
              maxLength={1}
              pattern="[0-9]*"
              value={digit}
              onChange={(event) => handleOtpChange(index, event.target.value)}
              onKeyDown={(event) => handleOtpKeyDown(event, index)}
              onPaste={handleOtpPaste}
              disabled={isVerifying}
            />
          ))}
        </div>
        {errors.otp && <p className="error" role="alert">{errors.otp}</p>}
        <button type="submit" disabled={isVerifying}>
          {isVerifying ? "Verifying..." : "Verify"}
        </button>
        <div className="resend-row">
          <span>Didn’t receive a code?</span>
          <button type="button" onClick={resendCode} disabled={countdown > 0}>
            {countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}
          </button>
        </div>
        {errors.resend && <p className="signup-status" role="status">{errors.resend}</p>}
      </form>
    );
  }

  if (step === "profile") {
    return (
      <form className="auth-form signup-flow" onSubmit={handleProfileSubmit} noValidate>
        <button
          className="signup-back"
          type="button"
          onClick={() => {
            setStep("verification");
            setErrors({});
            setCountdown(60);
            setTimerRun((run) => run + 1);
          }}
        >
          Back
        </button>
        <h1>Complete your profile</h1>
        <p className="signup-support">A little about you helps personalize your buyer account.</p>
        <div className="row">
          <label>
            <span>First name</span>
            <input
              name="firstName"
              autoComplete="given-name"
              placeholder="First name"
              value={form.firstName}
              onChange={updateForm}
              aria-invalid={Boolean(errors.firstName)}
            />
            {errors.firstName && <span className="error">{errors.firstName}</span>}
          </label>
          <label>
            <span>Last name</span>
            <input
              name="lastName"
              autoComplete="family-name"
              placeholder="Last name"
              value={form.lastName}
              onChange={updateForm}
              aria-invalid={Boolean(errors.lastName)}
            />
            {errors.lastName && <span className="error">{errors.lastName}</span>}
          </label>
        </div>
        <button type="submit">Create account</button>
      </form>
    );
  }

  if (step === "success") {
    return (
      <section className="auth-form signup-flow signup-success" role="status">
        <span className="success-mark" aria-hidden="true">✓</span>
        <h1>You’re all set, {form.firstName.trim()}.</h1>
        <p>Your buyer registration is complete in this demo.</p>
      </section>
    );
  }

  return (
    <form className="auth-form signup-flow" onSubmit={handleCredentialsSubmit} noValidate>
      <h1>Create an account</h1>
      <p className="signup-support">Start with your email and a secure password.</p>
      <label>
        <span>Email address</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={form.email}
          onChange={updateForm}
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email && <span className="error">{errors.email}</span>}
      </label>
      <label>
        <span>Password</span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Password"
          value={form.password}
          onChange={updateForm}
          aria-invalid={Boolean(errors.password)}
        />
        {errors.password && <span className="error">{errors.password}</span>}
      </label>
      <label>
        <span>Confirm password</span>
        <input
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Confirm password"
          value={form.confirmPassword}
          onChange={updateForm}
          aria-invalid={Boolean(errors.confirmPassword)}
        />
        {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
      </label>
      <button type="submit">Continue</button>
    </form>
  );
}
