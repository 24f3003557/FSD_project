import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/client.js";
import OrderCard from "../components/OrderCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const labels = {
  requested: "Needs your reply",
  accepted: "In progress",
  in_progress: "In progress",
  delivered: "Ready to review",
  completed: "Completed",
  cancelled: "Cancelled"
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/dashboard");
      setDashboard(data);
      setError("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (error) return <div role="alert" className="rounded-xl bg-red-50 p-5 text-red-800">{error}</div>;
  if (!dashboard) return <p className="py-20 text-center text-muted">Loading your dashboard…</p>;

  const orders = filter === "all" ? dashboard.orders : dashboard.orders.filter((order) => {
    if (filter === "buying") return order.buyer?._id === user?._id;
    return order.seller?._id === user?._id;
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Your campus corner</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1><p className="mt-2 text-muted">Keep your gigs and requests moving.</p></div>
        <Link to="/gigs/new" className="button-primary">＋ Create a gig</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Total orders", dashboard.orders.length, "↗"],
          ["Needs attention", (dashboard.counts.requested || 0) + (dashboard.counts.delivered || 0), "✳"],
          ["In progress", (dashboard.counts.accepted || 0) + (dashboard.counts.in_progress || 0), "◷"],
          ["Your active gigs", dashboard.gigs.filter((gig) => gig.status === "active").length, "✦"]
        ].map(([label, count, icon]) => <div key={label} className="rounded-2xl border border-line bg-white p-5"><div className="flex items-center justify-between text-sm text-muted"><span>{label}</span><span className="text-forest">{icon}</span></div><p className="mt-3 text-3xl font-bold">{count}</p></div>)}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_330px]">
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Your orders</h2>
            <div className="flex rounded-xl bg-white p-1 text-xs font-semibold">
              {[["all", "All"], ["buying", "Buying"], ["selling", "Selling"]].map(([value, label]) =>
                <button key={value} className={`rounded-lg px-3 py-2 ${filter === value ? "bg-forest text-white" : "text-muted"}`} onClick={() => setFilter(value)}>{label}</button>)}
            </div>
          </div>
          <div className="space-y-3">
            {orders.length ? orders.map((order) => <OrderCard key={order._id} order={order} onChanged={load} />) :
              <div className="rounded-2xl border border-dashed border-line bg-white p-9 text-center text-sm text-muted">No orders here yet. Browse a gig when you’re ready.</div>}
          </div>
        </section>
        <aside>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Your gigs</h2><Link className="text-sm font-bold text-forest" to="/gigs/new">＋ Add</Link></div>
          <div className="space-y-3">
            {dashboard.gigs.length ? dashboard.gigs.map((gig) => <div key={gig._id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-2"><h3 className="font-bold leading-5">{gig.title}</h3><span className="rounded-full bg-paper px-2 py-1 text-[10px] capitalize text-muted">{gig.status}</span></div>
              <p className="mt-2 text-xs text-muted">{gig.category} · {gig.deliveryDays} day delivery</p>
              <Link className="mt-3 inline-block text-xs font-bold text-forest" to={`/gigs/${gig._id}/edit`}>Edit gig →</Link>
            </div>) : <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-sm text-muted">You haven’t posted a gig yet. Share a skill with your campus.</div>}
          </div>
          <div className="mt-5 rounded-2xl bg-lime/50 p-5"><p className="font-bold">Little tip</p><p className="mt-1 text-sm leading-6 text-ink/70">A clear description and delivery date help students feel confident requesting your gig.</p></div>
        </aside>
      </div>
    </div>
  );
}
