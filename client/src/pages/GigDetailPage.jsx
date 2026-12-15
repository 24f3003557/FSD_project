import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function GigDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get(`/gigs/${id}`).then(({ data }) => setGig(data.gig)).catch((requestError) => setError(getErrorMessage(requestError)));
  }, [id]);
  if (error) return <p role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">{error}</p>;
  if (!gig) return <p className="py-20 text-center text-muted">Loading gig…</p>;

  return (
    <article className="mx-auto max-w-4xl">
      <Link className="text-sm font-bold text-forest" to="/">← Browse gigs</Link>
      <div className="mt-7 grid gap-7 md:grid-cols-[1fr_300px]">
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-9">
          <span className="rounded-full bg-[#edf4ee] px-3 py-1.5 text-xs font-bold text-forest">{gig.category}</span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{gig.title}</h1>
          <p className="mt-6 whitespace-pre-wrap text-base leading-7 text-muted">{gig.description}</p>
          {gig.tags?.length > 0 && <div className="mt-6 flex flex-wrap gap-2">{gig.tags.map((tag) => <span key={tag} className="rounded-full bg-paper px-3 py-1 text-xs text-muted">#{tag}</span>)}</div>}
        </div>
        <aside className="h-fit rounded-3xl border border-line bg-white p-6">
          <p className="text-2xl font-bold">{gig.transactionMode !== "swap" ? `₹${(gig.pricePaise / 100).toLocaleString("en-IN")}` : "Skill swap"}</p>
          <p className="mt-1 text-sm text-muted">Delivery in {gig.deliveryDays} day{gig.deliveryDays > 1 ? "s" : ""}</p>
          {gig.swapDescription && <div className="mt-4 rounded-xl bg-lime/40 p-3 text-sm"><strong>Looking to swap:</strong><p className="mt-1">{gig.swapDescription}</p></div>}
          <div className="my-5 border-t border-line pt-5"><p className="font-bold">{gig.seller?.name}</p><p className="mt-1 text-sm text-muted">{gig.seller?.collegeName || "Student freelancer"}</p>{gig.seller?.bio && <p className="mt-3 text-sm leading-6 text-muted">{gig.seller.bio}</p>}</div>
          {gig.seller?.skills?.length > 0 && <p className="mb-5 text-xs text-muted">{gig.seller.skills.join(" · ")}</p>}
          {gig.status === "active" ? <button className="button-primary w-full justify-center" onClick={() => {
            if (!user) navigate("/login");
            else navigate("/", { state: { requestGigId: gig._id } });
          }}>Request this gig <span>→</span></button> : <p className="rounded-xl bg-paper p-3 text-center text-sm font-semibold text-muted">This gig is currently paused.</p>}  
        </aside>
      </div>
    </article>
  );
}
