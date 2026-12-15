import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: "", collegeName: "", bio: "", role: "student", skillsText: "", linksText: "" });
  const [reputation, setReputation] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/users/me").then(({ data }) => {
      const profile = data.user;
      setForm({
        name: profile.name,
        collegeName: profile.collegeName || "",
        bio: profile.bio || "",
        role: profile.role,
        skillsText: (profile.skills || []).join(", "),
        linksText: (profile.portfolioLinks || []).join("\n")
      });
      setReputation(data.reputation);
    }).catch((requestError) => setError(getErrorMessage(requestError)));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch("/users/me", {
        name: form.name,
        collegeName: form.collegeName,
        bio: form.bio,
        role: form.role,
        skills: form.skillsText.split(",").map((value) => value.trim()).filter(Boolean),
        portfolioLinks: form.linksText.split("\n").map((value) => value.trim()).filter(Boolean)
      });
      setUser(data.user);
      setMessage("Profile saved. Your campus presence is looking good!");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow">A little about you</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Your profile</h1>
      <div className="mt-7 grid gap-6 md:grid-cols-[1fr_280px]">
        <form className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-8" onSubmit={submit}>
          <label className="label">Full name<input className="field mt-1.5" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required minLength={2} maxLength={60} /></label>
          <label className="label">Campus or college<input className="field mt-1.5" value={form.collegeName} onChange={(event) => setForm({ ...form, collegeName: event.target.value })} maxLength={100} placeholder="Your college" /></label>
          <label className="label">Short bio<textarea className="field mt-1.5 min-h-28 resize-y" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} maxLength={500} placeholder="What are you studying? What do you love helping with?" /></label>
          <label className="label">Account type<select className="field mt-1.5" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="student">I wanna hire (client)</option><option value="freelancer">I wanna freelance (student)</option></select></label>
          <label className="label">Skills <span className="font-normal text-muted">(comma separated)</span><input className="field mt-1.5" value={form.skillsText} onChange={(event) => setForm({ ...form, skillsText: event.target.value })} placeholder="Illustration, calculus, copywriting" /></label>
          <label className="label">Portfolio links <span className="font-normal text-muted">(one URL per line)</span><textarea className="field mt-1.5 min-h-24 resize-y" value={form.linksText} onChange={(event) => setForm({ ...form, linksText: event.target.value })} placeholder="https://…" /></label>
          {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button className="button-primary">Save profile <span>→</span></button>
        </form>
        <aside className="space-y-4">
          <div className="rounded-3xl bg-forest p-6 text-white">
            <p className="text-sm font-semibold text-lime">Campus reputation</p>
            <p className="mt-4 text-5xl font-bold">{reputation?.score ?? "—"}<span className="text-lg text-white/60">{reputation?.score != null ? "/100" : ""}</span></p>
            <p className="mt-2 text-sm text-white/70">{reputation?.completedOrders ? "Based on completed orders" : "Complete an order to start building yours."}</p>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6">
            <p className="font-bold">Your track record</p>
            <div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted">Rating</span><strong>{reputation?.reviewCount ? `${reputation.averageRating} / 5` : "No reviews yet"}</strong></div><div className="flex justify-between"><span className="text-muted">On-time delivery</span><strong>{reputation?.completedOrders ? `${reputation.onTimeRate}%` : "—"}</strong></div><div className="flex justify-between"><span className="text-muted">Completed</span><strong>{reputation?.completedOrders ?? 0}</strong></div></div>
          </div>
          <div className="rounded-3xl bg-lime/50 p-6"><p className="font-bold">Small tip</p><p className="mt-1 text-sm leading-6 text-ink/70">A photo and a few clear skills make it easier for your campus to trust you.</p></div>
        </aside>
      </div>
    </div>
  );
}
