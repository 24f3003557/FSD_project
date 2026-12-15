import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function SiteLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link className="flex items-center gap-2.5" to="/">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lg font-black text-white">c</span>
            <span className="text-lg font-extrabold tracking-tight">campus<span className="text-forest">gigs</span></span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted md:flex">
            <NavLink className={({ isActive }) => isActive ? "text-forest" : "hover:text-ink"} to="/">Explore</NavLink>
            {user && <NavLink className={({ isActive }) => isActive ? "text-forest" : "hover:text-ink"} to="/dashboard">Dashboard</NavLink>}
            {user && <NavLink className={({ isActive }) => isActive ? "text-forest" : "hover:text-ink"} to="/profile">My profile</NavLink>}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden text-sm font-medium sm:block">Hey, {user.name.split(" ")[0]}</span>
                {(user.role === "freelancer" || user.role === "admin") && <Link className="button-secondary hidden !px-3 !py-2 text-sm lg:inline-flex" to="/gigs/new">Post a gig</Link>}
                <button className="button-secondary !px-4 !py-2 text-sm" onClick={logout}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="hidden text-sm font-semibold hover:text-forest sm:block" to="/login">Log in</Link>
                <Link className="button-primary !px-4 !py-2 text-sm" to="/login?create=1">Join free <span aria-hidden="true">→</span></Link>
              </>
            )}
            <button type="button" className="grid h-10 w-10 place-items-center rounded-xl border border-line md:hidden" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            </button>
          </div>
        </div>
        <nav className={`${menuOpen ? "flex" : "hidden"} gap-5 overflow-x-auto border-t border-line px-5 py-3 text-sm font-semibold text-muted md:hidden`}>
          <NavLink to="/">Explore</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && <NavLink to="/profile">Profile</NavLink>}
          {user && (user.role === "freelancer" || user.role === "admin") && <Link to="/gigs/new">Post a gig</Link>}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12"><Outlet /></main>
      <footer className="border-t border-line px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-muted">
          <p>Made for campus. Built for student talent.</p>
          <nav className="flex gap-5" aria-label="Footer">
            <a className="hover:text-forest" href="#how-it-works">About</a>
            <a className="hover:text-forest" href="mailto:hello@campusgigs.local">Contact</a>
            <a className="hover:text-forest" href="https://github.com/24f3003557/FSD_project" target="_blank" rel="noreferrer">GitHub</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
