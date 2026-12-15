import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client.js";
import GigCard from "../components/GigCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const categories = ["All categories", "Tutoring", "Design", "Writing", "Coding", "Video editing", "Notes", "Career"];

export default function DiscoverPage() {
  const { user } = useAuth();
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

  async function loadGigs() {
    setLoading(true);
    setError("");
    try {
      const params = {
        ...filters,
        minPrice: filters.minPrice ? String(Math.round(Number(filters.minPrice) * 100)) : "",
        maxPrice: filters.maxPrice ? String(Math.round(Number(filters.maxPrice) * 100)) : ""
      };
      const { data } = await api.get("/gigs", { params: Object.fromEntries(Object.entries(params).filter(([, value]) => value)) });
      setGigs(data.gigs);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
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
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-forest px-7 py-10 text-white sm:px-12 sm:py-14 lg:px-16">
        <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border-[50px] border-white/5" />
        <div className="absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-lime" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-lime">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> Good things happen on campus
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">Small gigs.<br />Big <span className="text-lime">campus</span> energy.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/75">Get the help you need from someone who gets student life. Or turn your skills into your next side gig.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#gigs" className="button-lime">Find your gig <span>↓</span></a>
            {user?.role === "freelancer" && <Link to="/gigs/new" className="button-glass">Offer a service <span>↗</span></Link>}
            {!user && <Link to="/login?create=1" className="button-glass">Start earning <span>↗</span></Link>}
          </div>
        </div>
        <div className="relative mt-11 grid max-w-lg grid-cols-3 gap-3 border-t border-white/20 pt-5 text-center sm:absolute sm:bottom-9 sm:right-10 sm:mt-0 sm:w-[330px] sm:border-0 sm:pt-0">
          {[["01", "Real students"], ["02", "Fair prices"], ["03", "Skill swaps"]].map(([number, label]) =>
            <div className="rounded-2xl bg-white/10 p-3" key={number}><span className="block text-lg font-bold text-lime">{number}</span><span className="text-[11px] text-white/75">{label}</span></div>)}
        </div>
      </section>

      <section id="gigs" className="scroll-mt-24 pt-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Good help, close by</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Explore student gigs</h2></div>
          {user?.role === "freelancer" && <Link className="button-secondary" to="/gigs/new">＋ Post a gig</Link>}
        </div>

        <div className="mb-7 grid gap-3 rounded-2xl border border-line bg-white p-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1fr]">
          <input className="field" placeholder="Try “calculus”, “logo design”…" aria-label="Search gigs" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} />
          <select className="field" aria-label="Category" value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
            {categories.map((category) => <option key={category} value={category === "All categories" ? "" : category}>{category}</option>)}
          </select>
          <select className="field" aria-label="Gig type" value={filters.mode} onChange={(event) => setFilters({ ...filters, mode: event.target.value })}>
            <option value="">Paid or swap</option><option value="paid">Paid gigs</option><option value="swap">Skill swaps</option>
          </select>
          <input className="field" aria-label="Minimum price in rupees" type="number" min="0" placeholder="Min ₹" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} />
          <input className="field" aria-label="Maximum price in rupees" type="number" min="0" placeholder="Max ₹" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} />
          <select className="field" aria-label="Maximum delivery time" value={filters.deliveryDays} onChange={(event) => setFilters({ ...filters, deliveryDays: event.target.value })}>
            <option value="">Any delivery</option><option value="1">Within 1 day</option><option value="3">Within 3 days</option><option value="7">Within 1 week</option>
          </select>
        </div>

        {notice && <div className="mb-5 flex justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {loading ? <p className="py-16 text-center text-muted">Finding good campus gigs…</p> : gigs.length ? (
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
            <div className="text-3xl">✳</div><h3 className="mt-3 text-lg font-bold">No gigs just yet</h3>
            <p className="mt-1 text-sm text-muted">Try another search, or be the first to share a skill.</p>
            {user?.role === "freelancer" && <Link className="button-primary mt-5" to="/gigs/new">Post your first gig</Link>}
            {!user && <Link className="button-primary mt-5" to="/login?create=1">Join CampusGigs</Link>}
          </div>
        )}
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
          <button className="button-primary mt-5 w-full justify-center">Send request <span>↗</span></button>
        </form>
      </div>}
    </>
  );
}
