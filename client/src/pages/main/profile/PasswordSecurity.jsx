import React, { useState } from "react";
import { API_BASE_URL } from "../../../config/api.js";

function PasswordSecurity() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/password/change`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Couldn't change your password.");
      }

      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setMessage(data.message || "Password changed successfully.");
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

  return (
    <section className="profile_details_section">
      <header className="profile_section_header">
        <div>
          <h1>Password and security</h1>
          <p>Change your account password using your current password.</p>
        </div>
      </header>
      <form className="profile_security_form" onSubmit={handleSubmit}>
        <label>
          Current password
          <input
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            required
            value={form.currentPassword}
            onChange={updateField}
          />
        </label>
        <label>
          New password
          <input
            type="password"
            name="newPassword"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            value={form.newPassword}
            onChange={updateField}
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            value={form.confirmPassword}
            onChange={updateField}
          />
        </label>
        <p className="profile_security_hint">
          Use at least 8 characters, including an uppercase letter and a number
          (72-byte maximum).
        </p>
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
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating password..." : "Update password"}
        </button>
      </form>
    </section>
  );
}

export default PasswordSecurity;
