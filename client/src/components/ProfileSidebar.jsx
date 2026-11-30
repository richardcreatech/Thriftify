import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAddressCard,
  faCamera,
  faGear,
  faLock,
  faMoon,
  faSun,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import "../styles/profile_sidebar.css";
import { useTheme } from "../context/ThemeContext.jsx";

const profileSections = [
  { id: "overview", label: "Profile overview", icon: faUser },
  { id: "personal", label: "Edit profile", icon: faAddressCard },
  { id: "photo", label: "Change profile photo", icon: faCamera },
  { id: "account", label: "Account settings", icon: faGear },
  { id: "security", label: "Security and password", icon: faLock },
];

function ProfileSidebar({ activeSection, onSelectSection }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="profile_sidebar" aria-label="Profile and appearance">
      <nav className="profile_sidebar_navigation" aria-label="Profile sections">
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
      <div className="profile_sidebar_spacer" />
      <button
        type="button"
        className="profile_theme_toggle"
        aria-label="Toggle light and dark mode"
        aria-pressed={theme === "dark"}
        title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        onClick={toggleTheme}
      >
        <FontAwesomeIcon icon={theme === "dark" ? faMoon : faSun} />
      </button>
    </aside>
  );
}

export default ProfileSidebar;
