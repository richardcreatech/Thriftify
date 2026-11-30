import React, { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { API_BASE_URL } from "../../../config/api.js";

function ChangeProfilePhoto() {
  const { user, onPhotoUpdated } = useOutletContext();
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!image) {
      setError("Choose an image before uploading.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("image", image);
      const response = await fetch(`${API_BASE_URL}/auth/pic`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Couldn't update your profile photo.");
      }
      if (!data.image?.url) {
        throw new Error("The profile photo upload returned no image URL.");
      }

      onPhotoUpdated(data.image.url);
      setImage(null);
      setMessage(data.message || "Profile photo updated.");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (uploadError) {
      setError(uploadError.message || "Couldn't update your profile photo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="profile_details_section">
      <header className="profile_section_header">
        <div>
          <h1>Change profile photo</h1>
          <p>Choose a clear image so customers can recognize your store.</p>
        </div>
      </header>
      <form className="profile_photo_panel" onSubmit={handleSubmit}>
        <img
          src={user.avatar || "https://shorturl.at/KFqta"}
          alt={`${user.storeName || "Store"} profile`}
        />
        <div>
          <h2>{user.storeName || "Your store"}</h2>
          <p>JPG, PNG, or WebP images are supported.</p>
          <label htmlFor="profile_photo_input">Profile photo</label>
          <input
            ref={inputRef}
            id="profile_photo_input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              setImage(event.target.files?.[0] || null);
              setError("");
              setMessage("");
            }}
          />
          {image && <p>{image.name}</p>}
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
          <button type="submit" disabled={!image || isSubmitting}>
            {isSubmitting ? "Uploading..." : "Update photo"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default ChangeProfilePhoto;
