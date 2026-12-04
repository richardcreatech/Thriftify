import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faBoxesStacked,
  faBagShopping,
  faHeart,
  faUser,
  faGear,
  faBars,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

import { NavLink, Outlet, useLocation } from "react-router-dom";

import "../../styles/Main.css";

const pages = [
  {
    title: "Dashboard",
    path: "/app",
    icon: faHouse,
  },
  {
    title: "Marketplace",
    path: "/app/markets",
    icon: faBoxesStacked,
  },
  {
    title: "Orders",
    path: "/app/orders",
    icon: faBagShopping,
  },
  {
    title: "Wishlist",
    path: "/app/wishlist",
    icon: faHeart,
  },
  {
    title: "My Profile",
    path: "/app/profile",
    icon: faUser,
  },
  {
    title: "Settings",
    path: "/app/settings",
    icon: faGear,
  },
];

function Main() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentPage = pages.find((page) =>
    page.path === "/app"
      ? location.pathname === "/app"
      : location.pathname.startsWith(page.path),
  ) || {
    title: "Thriftify",
    icon: faHouse,
  };

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <main id="my_main_app">
      {/* Main Header */}
      <header className="app_header">
        <div className="app_page_identity">
          <div className="page_icon">
            <FontAwesomeIcon icon={currentPage.icon} />
          </div>

          <div>
            <span className="app_brand">THRIFTIFY</span>
          </div>
        </div>

        <button
          className={`sidebar_toggle ${sidebarOpen ? "active" : ""}`}
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={sidebarOpen}
        >
          <FontAwesomeIcon icon={sidebarOpen ? faXmark : faBars} />
        </button>
      </header>

      {/* Application Content */}
      <section id="my_app">
        <Outlet />
      </section>

      {/* Optional Right Sidebar */}
      {sidebarOpen && (
        <>
          <div
            className="sidebar_backdrop"
            onClick={() => setSidebarOpen(false)}
          />

          <aside id="my_pages">
            <div className="sidebar_heading">
              <span className="sidebar_count">Explore</span>
            </div>

            <nav className="app_navigation">
              {pages.map((page) => (
                <NavLink
                  key={page.path}
                  to={page.path}
                  end={page.path === "/app"}
                  className={({ isActive }) =>
                    `nav_item ${isActive ? "active" : ""}`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <FontAwesomeIcon icon={page.icon} />
                  <span>{page.title}</span>
                </NavLink>
              ))}
            </nav>

          
          </aside>
        </>
      )}
    </main>
  );
}

export default Main;
