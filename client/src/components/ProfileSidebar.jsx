import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAddressCard,
  faCamera,
  faGear,
  faLock,
  faUser,
} from "@fortawesome/free-solid-svg-icons";

const profileSections = [
  { id: "overview", label: "Profile overview", icon: faUser },
  { id: "personal", label: "Edit profile", icon: faAddressCard },
  { id: "photo", label: "Change profile photo", icon: faCamera },
  { id: "account", label: "Account settings", icon: faGear },
  { id: "security", label: "Security and password", icon: faLock },
];

function ProfileSidebar({ activeSection, onSelectSection }) {
  return (
    <nav className="profile_sidebar" aria-label="Profile sections">
      {/* <span className="profile_sidebar_label">PROFILE</span> */}
      {profileSections.map((section) => (
        <button
          key={section.id}
          type="button"
          className={`profile_sidebar_link${activeSection === section.id ? " active" : ""}`}
          aria-label={section.label}
          aria-current={activeSection === section.id ? "page" : undefined}
          title={section.label}
          onClick={() => onSelectSection(section.id)}
        >
          <FontAwesomeIcon icon={section.icon} />
        </button>
      ))}
    </nav>
  );
}

export default ProfileSidebar;
