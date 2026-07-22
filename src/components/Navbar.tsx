import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const navLinkBase =
  "px-3 py-2 text-sm font-medium transition-colors rounded-md";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-base-700 bg-base-950/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-trust-dim shadow-glow">
            <svg className="h-4 w-4 text-trust" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
              />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink-100">
            CyberShield <span className="text-trust">AI</span>
          </span>
        </NavLink>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? "text-trust" : "text-ink-300 hover:text-ink-100"}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/analyzer"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? "text-trust" : "text-ink-300 hover:text-ink-100"}`
            }
          >
            Analyzer
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? "text-trust" : "text-ink-300 hover:text-ink-100"}`
            }
          >
            History
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? "text-trust" : "text-ink-300 hover:text-ink-100"}`
            }
          >
            About
          </NavLink>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden font-mono text-xs text-ink-500 sm:inline">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="rounded-md border border-base-700 px-3 py-1.5 text-sm text-ink-300 transition-colors hover:border-threat/50 hover:text-threat"
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="rounded-md bg-trust px-4 py-1.5 text-sm font-medium text-base-950 transition-opacity hover:opacity-90"
            >
              Sign in
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}
