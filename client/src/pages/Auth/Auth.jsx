
import { Outlet, NavLink } from "react-router-dom";
import "../../styles/Auth.css";

export default function Auth() {
  return (
    <div className="auth-page">
      <div className="auth-card">

        <aside className="auth-visual">
          <span className="auth-brand">THRIFTIFY / STUDIO</span>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">
              YOUR CREATIVE WORKSPACE
            </span>

            <h2>
              Create something worth remembering.
            </h2>

            <p>
              An AI-assisted workspace to craft, refine
              and elevate your creative ideas.
            </p>
          </div>

          <span className="auth-footer">
            © 2026 THRIFTIFY STUDIO
          </span>
        </aside>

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
