import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function SiteLayout() {
  const { user, logout } = useAuth();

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
                <button className="button-secondary !px-4 !py-2 text-sm" onClick={logout}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="hidden text-sm font-semibold hover:text-forest sm:block" to="/login">Log in</Link>
                <Link className="button-primary !px-4 !py-2 text-sm" to="/login?create=1">Join free <span aria-hidden="true">↗</span></Link>
              </>
            )}
          </div>
        </div>
        <nav className="flex gap-5 overflow-x-auto border-t border-line px-5 py-2.5 text-xs font-semibold text-muted md:hidden">
          <NavLink to="/">Explore</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && <NavLink to="/profile">Profile</NavLink>}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12"><Outlet /></main>
      <footer className="border-t border-line px-5 py-7 text-center text-xs text-muted">
        Made for campus. Built for student talent. <span className="mx-1">·</span> CampusGigs
      </footer>
    </div>
  );
}
