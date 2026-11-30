import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../config/api.js";

function ProfileEditDialog({ user, isOpen, onClose, onSaved }) {
  const [editStep, setEditStep] = useState("edit");
  const [editForm, setEditForm] = useState({
    username: "",
    bio: "",
    phoneNumber: "",
    country: "",
    otp: "",
  });
  const [editError, setEditError] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setEditForm({
      username: user.username || "",
      bio: user.bio || "",
      phoneNumber: user.phoneNumber || "",
      country: user.location || "",
      otp: "",
    });
    setEditStep("edit");
    setEditError("");
    setEditMessage("");
    setIsSubmitting(false);
  }, [isOpen, user]);

  const requestVerificationCode = async () => {
    setIsSubmitting(true);
    setEditError("");
    setEditMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/profile/edit/request-verification`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Couldn't send a verification code.");
      }

      setEditMessage(data.message);
      setEditStep("verify");
    } catch (error) {
      setEditError(error.message || "Couldn't send a verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestVerification = async (event) => {
    event.preventDefault();
    await requestVerificationCode();
  };

  const handleConfirmEdit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setEditError("");

    try {
      const formData = new FormData();
      formData.append("otp", editForm.otp);
      formData.append("username", editForm.username);
      formData.append("bio", editForm.bio);
      formData.append("phoneNumber", editForm.phoneNumber);
      formData.append("country", editForm.country);
      const response = await fetch(
        `${API_BASE_URL}/auth/profile/edit/confirm`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: formData,
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Couldn't update your profile.");
      }

      onSaved(data.seller);
      onClose();
    } catch (error) {
      setEditError(error.message || "Couldn't update your profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="profile_edit_overlay">
      <section
        className="profile_edit_dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile_edit_title"
      >
        <div className="profile_edit_dialog_header">
          <div>
            <h2 id="profile_edit_title">Edit personal information</h2>
            <p>
              {editStep === "edit"
                ? "Your changes are saved after you verify your email."
                : "Enter the 6-digit code sent to your account email."}
            </p>
          </div>
          <button
            type="button"
            className="profile_edit_close"
            onClick={onClose}
            aria-label="Close profile editor"
          >
            ×
          </button>
        </div>

        {editError && (
          <p className="profile_edit_error" role="alert">
            {editError}
          </p>
        )}
        {editMessage && (
          <p className="profile_edit_message" role="status">
            {editMessage}
          </p>
        )}

        {editStep === "edit" ? (
          <form onSubmit={handleRequestVerification}>
            <label>
              Username
              <input
                type="text"
                value={editForm.username}
                maxLength={50}
                required
                onChange={(event) =>
                  setEditForm((currentForm) => ({
                    ...currentForm,
                    username: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Bio
              <textarea
                value={editForm.bio}
                maxLength={1000}
                rows={4}
                onChange={(event) =>
                  setEditForm((currentForm) => ({
                    ...currentForm,
                    bio: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Phone number
              <input
                type="tel"
                value={editForm.phoneNumber}
                maxLength={50}
                onChange={(event) =>
                  setEditForm((currentForm) => ({
                    ...currentForm,
                    phoneNumber: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Country
              <input
                type="text"
                value={editForm.country}
                maxLength={100}
                onChange={(event) =>
                  setEditForm((currentForm) => ({
                    ...currentForm,
                    country: event.target.value,
                  }))
                }
              />
            </label>
            <div className="profile_edit_actions">
              <button
                type="button"
                className="profile_edit_cancel"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending code..." : "Continue to verification"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleConfirmEdit}>
            <label>
              Verification code
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={editForm.otp}
                onChange={(event) =>
                  setEditForm((currentForm) => ({
                    ...currentForm,
                    otp: event.target.value.replace(/\D/g, "").slice(0, 6),
                  }))
                }
              />
            </label>
            <div className="profile_edit_actions">
              <button
                type="button"
                className="profile_edit_cancel"
                onClick={() => setEditStep("edit")}
              >
                Back
              </button>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Verifying..." : "Verify and save"}
              </button>
            </div>
            <button
              type="button"
              className="profile_edit_resend"
              onClick={requestVerificationCode}
              disabled={isSubmitting}
            >
              Send a new code
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

export default ProfileEditDialog;
