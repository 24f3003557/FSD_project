import { useState } from "react";
import api, { getErrorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const statusClass = {
  requested: "bg-amber-50 text-amber-800",
  accepted: "bg-blue-50 text-blue-800",
  in_progress: "bg-blue-50 text-blue-800",
  delivered: "bg-violet-50 text-violet-800",
  completed: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-slate-100 text-slate-600"
};

export default function OrderCard({ order, onChanged }) {
  const { user } = useAuth();
  const [delivery, setDelivery] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isSeller = order.seller?._id === user?._id || order.seller === user?._id;
  const isBuyer = !isSeller;

  async function act(action, body = {}) {
    setError("");
    setBusy(true);
    try {
      await api.post(`/orders/${order._id}/${action}`, body);
      onChanged();
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function review(event) {
    event.preventDefault();
    const submitted = await act("reviews", { rating: Number(rating), comment });
    if (submitted) setComment("");
  }

  return (
    <article className="rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{order.gig?.title || "Campus gig"}</h3>
          <p className="mt-1 text-sm text-muted">
            {isSeller ? `Buyer: ${order.buyer?.name}` : `Freelancer: ${order.seller?.name}`}
            <span className="mx-2">·</span>{order.transactionMode === "swap" ? "Skill swap" : `₹${((order.agreedPricePaise || 0) / 100).toLocaleString("en-IN")}`}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass[order.status] || "bg-slate-100"}`}>
          {order.status.replace("_", " ")}
        </span>
      </div>
      {order.requirements && <p className="mt-3 text-sm text-muted">{order.requirements}</p>}
      {order.swapDescription && <p className="mt-2 text-sm text-muted">Swap offer: {order.swapDescription}</p>}
      {order.delivery && <div className="mt-4 rounded-xl bg-paper p-4 text-sm"><strong>Delivery:</strong> {order.delivery}</div>}
      <p className="mt-3 text-xs text-muted">Due {new Date(order.dueAt).toLocaleDateString()}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {isSeller && order.status === "requested" &&
          <button className="button-primary !py-2 text-xs" disabled={busy} onClick={() => act("accept")}>Accept order</button>}
        {isSeller && ["accepted", "in_progress"].includes(order.status) &&
          <form className="flex w-full flex-col gap-2 sm:flex-row" onSubmit={(event) => {
            event.preventDefault();
            if (delivery.trim()) act("deliver", { delivery });
          }}>
            <input className="field flex-1" placeholder="Add your delivery link or note" value={delivery} onChange={(event) => setDelivery(event.target.value)} required minLength={5} />
            <button className="button-primary !py-2 text-xs" disabled={busy}>Deliver</button>
          </form>}
        {isBuyer && order.status === "delivered" &&
          <button className="button-primary !py-2 text-xs" disabled={busy} onClick={() => act("complete")}>Confirm completion</button>}
        {isBuyer && order.status === "completed" && !order.reviewedByMe &&
          <form className="mt-2 grid w-full gap-2 sm:grid-cols-[100px_1fr_auto]" onSubmit={review}>
            <select className="field" aria-label="Rating" value={rating} onChange={(event) => setRating(event.target.value)}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} ★</option>)}
            </select>
            <input className="field" placeholder="Share a quick review" maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} />
            <button className="button-secondary !py-2 text-xs" disabled={busy}>Leave review</button>
          </form>}
        {isBuyer && order.status === "completed" && order.reviewedByMe &&
          <p className="mt-3 text-sm font-medium text-emerald-700">Thanks for sharing your review.</p>}
        {isBuyer && order.status === "requested" &&
          <button className="button-secondary !py-2 text-xs" disabled={busy} onClick={() => act("cancel")}>Cancel request</button>}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </article>
  );
}
