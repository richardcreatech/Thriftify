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
import { NavLink } from "react-router-dom";
import "../styles/profile_sidebar.css";
import { useTheme } from "../context/ThemeContext.jsx";

const profileSections = [
  { path: "/main/profile", label: "Profile overview", icon: faUser, end: true },
  { path: "/main/profile/personal", label: "Personal information", icon: faAddressCard },
  { path: "/main/profile/photo", label: "Change profile photo", icon: faCamera },
  { path: "/main/profile/settings", label: "Settings", icon: faGear },
  { path: "/main/profile/security", label: "Password and security", icon: faLock },
];

function ProfileSidebar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="profile_sidebar" aria-label="Profile and appearance">
      <nav className="profile_sidebar_navigation" aria-label="Profile sections">
        {profileSections.map((section) => (
          <NavLink
            key={section.path}
            to={section.path}
            end={section.end}
            className={({ isActive }) =>
              `profile_sidebar_link${isActive ? " active" : ""}`
            }
            title={section.label}
            aria-label={section.label}
          >
            <FontAwesomeIcon icon={section.icon} />
          </NavLink>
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
