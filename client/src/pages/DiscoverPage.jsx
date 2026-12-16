import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client.js";
import GigCard from "../components/GigCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const categories = ["All categories", "Tutoring", "Design", "Writing", "Coding", "Video editing", "Notes", "Career"];

export default function DiscoverPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [gigs, setGigs] = useState([]);
  const [filters, setFilters] = useState({ q: "", category: "", mode: "", minPrice: "", maxPrice: "", deliveryDays: "" });
  const [orderGig, setOrderGig] = useState(null);
  const [orderMode, setOrderMode] = useState("paid");
  const [requirements, setRequirements] = useState("");
  const [swapDescription, setSwapDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [slowLoading, setSlowLoading] = useState(false);
  const [moreFilters, setMoreFilters] = useState(false);
  const [heroSearch, setHeroSearch] = useState("");

  async function loadGigs() {
    setLoading(true);
    setError("");
    setSlowLoading(false);
    const slowTimer = window.setTimeout(() => setSlowLoading(true), 3000);
    try {
      const params = {
        ...filters,
        minPrice: filters.minPrice ? String(Math.round(Number(filters.minPrice) * 100)) : "",
        maxPrice: filters.maxPrice ? String(Math.round(Number(filters.maxPrice) * 100)) : ""
      };
      const { data } = await api.get("/gigs", { params: Object.fromEntries(Object.entries(params).filter(([, value]) => value)) });
      setGigs(data.gigs);
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      notify(message, "error");
    } finally {
      window.clearTimeout(slowTimer);
      setSlowLoading(false);
      setLoading(false);
    }
  }
  useEffect(() => { loadGigs(); }, [filters.q, filters.category, filters.mode, filters.minPrice, filters.maxPrice, filters.deliveryDays]);

  useEffect(() => {
    const requestGigId = location.state?.requestGigId;
    if (!requestGigId) return;
    api.get(`/gigs/${requestGigId}`)
      .then(({ data }) => {
        setOrderGig(data.gig);
        setOrderMode(data.gig.transactionMode === "swap" ? "swap" : "paid");
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => navigate("/", { replace: true, state: null }));
  }, [location.state, navigate]);

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post(`/gigs/${orderGig._id}/orders`, {
        transactionMode: orderMode,
        requirements,
        swapDescription: orderMode === "swap" ? swapDescription : ""
      });
      setOrderGig(null);
      setRequirements("");
      setSwapDescription("");
      setNotice("Your request is on its way. Track it from your dashboard.");
      notify("Request sent successfully.");
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      notify(message, "error");
    }
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-forest px-7 py-10 text-white sm:px-12 sm:py-14 lg:px-16">
        <div className="pointer-events-none absolute -right-16 -top-28 z-0 h-80 w-80 rounded-full border-[50px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 z-0 h-56 w-56 rounded-full bg-lime/90" />
        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
          <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-lime">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> Good things happen on campus
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">Small gigs.<br />Big <span className="text-lime">campus</span> energy.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/75">Get the help you need from someone who gets student life. Or turn your skills into your next side gig.</p>
          <form className="mt-7 flex max-w-lg gap-2 rounded-2xl bg-white p-2" onSubmit={(event) => { event.preventDefault(); setFilters({ ...filters, q: heroSearch }); document.querySelector("#gigs")?.scrollIntoView(); }}>
            <input className="min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-slate-500" value={heroSearch} onChange={(event) => setHeroSearch(event.target.value)} placeholder="Search tutoring, design, coding…" aria-label="Search gigs from hero" />
            <button className="rounded-xl bg-lime px-4 py-2.5 text-sm font-bold text-ink" type="submit">Search</button>
          </form>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#gigs" className="button-lime">Find your gig <span>↓</span></a>
            {user?.role === "freelancer" && <Link to="/gigs/new" className="button-glass">Offer a service <span>→</span></Link>}
            {!user && <Link to="/login?create=1" className="button-glass">Start earning <span>→</span></Link>}
          </div>
        </div>
          <div className="relative hidden lg:block">
            <div className="ml-auto max-w-sm space-y-3">
              {(gigs.slice(0, 3).length ? gigs.slice(0, 3) : [
                { _id: "sample-1", category: "Tutoring", title: "Calculus exam tutoring", deliveryDays: 2, pricePaise: 30000 },
                { _id: "sample-2", category: "Design", title: "Portfolio poster design", deliveryDays: 3, pricePaise: 50000 },
                { _id: "sample-3", category: "Coding", title: "Python project help", deliveryDays: 1, pricePaise: 40000 }
              ]).map((gig, index) => (
                <div key={gig._id} className={`rounded-2xl border border-white/15 bg-white p-4 text-ink shadow-soft ${index === 1 ? "ml-8" : index === 2 ? "ml-16" : ""}`}>
                  <div className="flex items-start justify-between gap-3"><span className="rounded-full bg-[#edf4ee] px-2.5 py-1 text-xs font-bold text-forest">{gig.category}</span><span className="font-bold text-forest">{gig.pricePaise ? `₹${(gig.pricePaise / 100).toLocaleString("en-IN")}` : "Skill swap"}</span></div>
                  <p className="mt-3 font-bold">{gig.title}</p><p className="mt-1 text-xs text-muted">{gig.deliveryDays} day{gig.deliveryDays === 1 ? "" : "s"} delivery</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="gigs" className="scroll-mt-24 pt-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Good help, close by</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Explore student gigs</h2></div>
          {user?.role === "freelancer" && <Link className="button-secondary" to="/gigs/new">＋ Post a gig</Link>}
        </div>

        <div className="mb-4 flex gap-2 overflow-x-auto pb-2" aria-label="Gig categories">
          {categories.map((category) => {
            const value = category === "All categories" ? "" : category;
            return (
              <button key={category} type="button" className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition ${filters.category === value ? "border-forest bg-forest text-white" : "border-line bg-white text-ink hover:border-forest"}`} onClick={() => setFilters({ ...filters, category: value })}>
                {category}
              </button>
            );
          })}
        </div>

        <div className="mb-7 rounded-2xl border border-line bg-white p-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto]">
            <input className="field" placeholder="Try “calculus”, “logo design”…" aria-label="Search gigs" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} />
            <select className="field" aria-label="Category" value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
              {categories.map((category) => <option key={category} value={category === "All categories" ? "" : category}>{category}</option>)}
            </select>
            <div className="flex gap-2">
              <button type="button" className="button-secondary h-[46px]" aria-expanded={moreFilters} onClick={() => setMoreFilters((open) => !open)}>More filters</button>
              {(filters.q || filters.category || filters.mode || filters.minPrice || filters.maxPrice || filters.deliveryDays) &&
                <button type="button" className="h-[46px] px-2 text-sm font-bold text-forest underline underline-offset-4" onClick={() => setFilters({ q: "", category: "", mode: "", minPrice: "", maxPrice: "", deliveryDays: "" })}>Clear</button>}
            </div>
          </div>
          {moreFilters && <div className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <select className="field" aria-label="Gig type" value={filters.mode} onChange={(event) => setFilters({ ...filters, mode: event.target.value })}>
              <option value="">Paid or swap</option><option value="paid">Paid gigs</option><option value="swap">Skill swaps</option>
            </select>
            <input className="field" aria-label="Minimum price in rupees" type="number" min="0" placeholder="Min ₹" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} />
            <input className="field" aria-label="Maximum price in rupees" type="number" min="0" placeholder="Max ₹" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} />
            <select className="field" aria-label="Maximum delivery time" value={filters.deliveryDays} onChange={(event) => setFilters({ ...filters, deliveryDays: event.target.value })}>
              <option value="">Any delivery</option><option value="1">Within 1 day</option><option value="3">Within 3 days</option><option value="7">Within 1 week</option>
            </select>
          </div>}
        </div>

        {notice && <div className="mb-5 flex justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {loading ? <div className="py-4" aria-busy="true">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-64 animate-pulse rounded-3xl border border-line bg-white p-6"><div className="h-5 w-24 rounded bg-slate-200" /><div className="mt-6 h-6 w-3/4 rounded bg-slate-200" /><div className="mt-4 h-16 rounded bg-slate-100" /></div>)}</div>
          {slowLoading && <p className="mt-5 text-center text-sm text-muted">Waking up the server, this can take a few seconds…</p>}
        </div> : gigs.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{gigs.map((gig) => <GigCard key={gig._id} gig={gig} onOrder={(selected) => {
            if (!user) {
              navigate("/login");
              return;
            }
            setError("");
            setOrderGig(selected);
            setOrderMode(selected.transactionMode === "swap" ? "swap" : "paid");
          }} />)}</div>
        ) : (
          <div className="rounded-3xl border border-dashed border-line bg-white px-5 py-14 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lime/60 text-3xl" aria-hidden="true">👋</div><h3 className="mt-3 text-lg font-bold">No gigs just yet</h3>
            <p className="mt-1 text-sm text-muted">Try another search, or be the first to share a skill.</p>
            {user?.role === "freelancer" && <Link className="button-primary mt-5" to="/gigs/new">Post the first gig</Link>}
            {!user && <Link className="button-primary mt-5" to="/login?create=1">Join CampusGigs</Link>}
          </div>
        )}
      </section>

      <section id="how-it-works" className="mt-14 rounded-[2rem] border border-line bg-white px-6 py-8 sm:px-10">
        <p className="eyebrow">How it works</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[["1", "Post", "Share a skill or say what help you need."], ["2", "Connect", "Match with a student on your campus."], ["3", "Get paid or swap", "Complete the gig or exchange skills."]].map(([number, title, copy]) =>
            <div key={number} className="flex gap-4 rounded-2xl bg-paper p-5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime font-bold text-ink">{number}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted">{copy}</p></div></div>)}
        </div>
      </section>

      <section id="about" className="scroll-mt-24 mt-14 grid gap-8 rounded-[2rem] bg-forest px-6 py-9 text-white sm:px-10 md:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="eyebrow !text-lime">About CampusGigs</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Built for talent that lives around you.</h2>
        </div>
        <div className="text-sm leading-7 text-white/75">
          <p>CampusGigs is a student-focused marketplace for sharing skills, finding affordable help, and building experience within a campus community.</p>
          <p className="mt-3">From tutoring and design to coding and writing, students can post gigs, send requests, exchange skills, and keep all their work organised from a single dashboard.</p>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 mt-14 rounded-[2rem] border border-line bg-white px-6 py-9 sm:px-10">
        <p className="eyebrow">Contact</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">Let&apos;s connect</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a className="rounded-2xl bg-paper p-5 transition hover:ring-2 hover:ring-forest/20" href="mailto:sudeepb46@gmail.com">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Email</p>
            <p className="mt-2 font-bold text-forest">sudeepb46@gmail.com</p>
          </a>
          <a className="rounded-2xl bg-paper p-5 transition hover:ring-2 hover:ring-forest/20" href="tel:+919980348052">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Phone</p>
            <p className="mt-2 font-bold text-forest">+91 9980348052</p>
          </a>
          <a className="rounded-2xl bg-paper p-5 transition hover:ring-2 hover:ring-forest/20" href="https://github.com/24f3003557" target="_blank" rel="noreferrer">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">GitHub</p>
            <p className="mt-2 font-bold text-forest">24f3003557</p>
          </a>
          <a className="rounded-2xl bg-paper p-5 transition hover:ring-2 hover:ring-forest/20" href="https://www.linkedin.com/in/sudeep-suresh-biradar-74789233b/" target="_blank" rel="noreferrer">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">LinkedIn</p>
            <p className="mt-2 font-bold text-forest">Sudeep Suresh Biradar</p>
          </a>
        </div>
      </section>

      {orderGig && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOrderGig(null)}>
        <form onSubmit={placeOrder} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-start justify-between gap-3"><div><p className="eyebrow">New request</p><h2 className="mt-2 text-2xl font-bold">{orderGig.title}</h2></div><button type="button" className="text-2xl text-muted" aria-label="Close" onClick={() => setOrderGig(null)}>×</button></div>
          {orderGig.transactionMode === "both" && <label className="label mt-5">How would you like to work together?
            <select className="field mt-1.5" value={orderMode} onChange={(event) => setOrderMode(event.target.value)}><option value="paid">Pay ₹{(orderGig.pricePaise / 100).toLocaleString("en-IN")}</option><option value="swap">Offer a skill swap</option></select>
          </label>}
          <label className="label mt-5">{orderMode === "swap" ? "What skill can you offer in exchange?" : "What do you need help with?"}
            <textarea className="field mt-1.5 min-h-28 resize-y" value={orderMode === "swap" ? swapDescription : requirements} onChange={(event) => orderMode === "swap" ? setSwapDescription(event.target.value) : setRequirements(event.target.value)} maxLength={2000} required placeholder={orderMode === "swap" ? "I can help with…" : "Share a few details so the freelancer can get started…"} />
          </label>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          <button className="button-primary mt-5 w-full justify-center">Send request <span>→</span></button>
        </form>
      </div>}
    </>
  );
}
