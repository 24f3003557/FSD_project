import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/client.js";

export default function PublicProfilePage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/users/${id}`)
      .then(({ data }) => setProfile(data))
      .catch((requestError) => setError(getErrorMessage(requestError)));
  }, [id]);

  if (error) return <p role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">{error}</p>;
  if (!profile) return <p className="py-20 text-center text-muted">Loading student profile…</p>;

  const { user, reputation, reviews } = profile;
  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/" className="text-sm font-bold text-forest">← Browse gigs</Link>
      <div className="mt-7 grid gap-5 md:grid-cols-[1fr_280px]">
        <section className="rounded-3xl border border-line bg-white p-7 sm:p-9">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-lime text-xl font-black text-forest">{user.name.charAt(0).toUpperCase()}</span>
          <h1 className="mt-5 text-3xl font-bold">{user.name}</h1>
          <p className="mt-1 text-sm text-muted">{user.collegeName || "Campus freelancer"} · {user.role}</p>
          {user.bio && <p className="mt-5 leading-7 text-muted">{user.bio}</p>}
          {user.skills?.length > 0 && <div className="mt-6"><p className="text-xs font-bold uppercase tracking-wider text-muted">Skills</p><div className="mt-2 flex flex-wrap gap-2">{user.skills.map((skill) => <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-semibold" key={skill}>{skill}</span>)}</div></div>}
          {user.portfolioLinks?.length > 0 && <div className="mt-6"><p className="text-xs font-bold uppercase tracking-wider text-muted">Portfolio</p><ul className="mt-2 space-y-2">{user.portfolioLinks.map((url) => <li key={url}><a className="break-all text-sm font-medium text-forest underline" href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul></div>}
        </section>
        <aside className="space-y-4">
          <div className="rounded-3xl bg-forest p-6 text-white"><p className="text-sm font-semibold text-lime">Campus reputation</p><p className="mt-4 text-5xl font-bold">{reputation.score ?? "—"}<span className="text-lg text-white/60">{reputation.score != null ? "/100" : ""}</span></p><p className="mt-2 text-sm text-white/70">{reputation.completedOrders} completed · {reputation.onTimeRate}% on time</p></div>
          <div className="rounded-3xl border border-line bg-white p-6"><h2 className="font-bold">Student reviews</h2>{reviews.length ? <div className="mt-4 space-y-4">{reviews.map((review) => <article className="border-t border-line pt-3" key={review._id}><p className="font-semibold">{review.reviewer?.name || "Student"} <span className="ml-1 text-amber-500">{review.rating} ★</span></p><p className="mt-1 text-sm leading-6 text-muted">{review.comment || "No written comment."}</p></article>)}</div> : <p className="mt-3 text-sm text-muted">No reviews yet.</p>}</div>
        </aside>
      </div>
    </div>
  );
}
