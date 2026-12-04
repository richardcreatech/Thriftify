import { Outlet, NavLink } from "react-router-dom";
import "../../styles/Auth.css";

export default function Auth() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left: image / brand panel (same on both routes) */}
        <aside className="auth-visual">
          <h2>Create your vision</h2>
          <p>An AI-assisted workspace to craft and elevate your ideas.</p>
        </aside>

        {/* Right: tabs + whichever form the route matches */}
        <main className="auth-form-side">
          <nav className="auth-tabs">
            <NavLink to="/signup">Sign up</NavLink>
            <NavLink to="/login">Log in</NavLink>
          </nav>

          <Outlet />
        </main>
      </div>
    </div>
  );
}