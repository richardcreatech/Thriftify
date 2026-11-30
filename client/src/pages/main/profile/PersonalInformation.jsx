import React from "react";
import { useOutletContext } from "react-router-dom";

function PersonalInformation() {
  const { user, onEditProfile } = useOutletContext();

  return (
    <section className="profile_details_section">
      <header className="profile_section_header">
        <div>
          <h1>Personal information</h1>
          <p>Manage the details shown on your seller profile.</p>
        </div>
        <button type="button" onClick={onEditProfile}>
          Edit information
        </button>
      </header>
      <dl className="profile_details_grid">
        <div>
          <dt>Username</dt>
          <dd>{user.username || "Not provided"}</dd>
        </div>
        <div>
          <dt>Store name</dt>
          <dd>{user.storeName || "Not provided"}</dd>
        </div>
        <div>
          <dt>Phone number</dt>
          <dd>{user.phoneNumber || "Not provided"}</dd>
        </div>
        <div>
          <dt>Country</dt>
          <dd>{user.location || "Not provided"}</dd>
        </div>
        <div className="profile_detail_wide">
          <dt>Bio</dt>
          <dd>{user.bio || "Not provided"}</dd>
        </div>
      </dl>
    </section>
  );
}

export default PersonalInformation;
