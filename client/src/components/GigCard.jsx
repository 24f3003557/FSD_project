import { Link } from "react-router-dom";

const money = (paise) => `₹${(paise / 100).toLocaleString("en-IN")}`;

export default function GigCard({ gig, onOrder }) {
  return (
    <article className="group flex h-full flex-col rounded-3xl border border-line bg-white p-5 transition hover:-translate-y-1 hover:shadow-soft sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <span className="rounded-full bg-[#edf4ee] px-3 py-1.5 text-xs font-bold text-forest">{gig.category}</span>
        <span className="text-xs font-medium text-muted">{gig.deliveryDays} day{gig.deliveryDays === 1 ? "" : "s"}</span>
      </div>
      <Link to={`/gigs/${gig._id}`} className="mb-2 text-lg font-bold leading-snug tracking-tight group-hover:text-forest">{gig.title}</Link>
      <p className="mb-5 line-clamp-3 flex-1 text-sm leading-6 text-muted">{gig.description}</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {gig.transactionMode !== "swap" && <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold">{money(gig.pricePaise)}</span>}
        {gig.transactionMode !== "paid" && <span className="rounded-full bg-lime/50 px-3 py-1 text-xs font-semibold">Skill swap</span>}
      </div>
      <div className="flex items-center justify-between border-t border-line pt-4">
        <Link to={`/users/${gig.seller?._id}`} className="min-w-0">
          <span className="block truncate text-sm font-bold">{gig.seller?.name || "Campus freelancer"}</span>
          <span className="text-xs text-muted">{gig.seller?.collegeName || "Student freelancer"}</span>
        </Link>
        <button className="button-primary !px-3.5 !py-2 text-xs" onClick={() => onOrder(gig)}>Request</button>
      </div>
    </article>
  );
}
