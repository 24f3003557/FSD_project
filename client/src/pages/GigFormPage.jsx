import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";

const initialForm = {
  title: "", description: "", category: "Tutoring", tagsText: "",
  transactionMode: "paid", price: "", swapDescription: "", deliveryDays: "3", status: "active"
};

export default function GigFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/gigs/${id}`).then(({ data }) => setForm({
      ...data.gig,
      price: data.gig.pricePaise ? String(data.gig.pricePaise / 100) : "",
      tagsText: data.gig.tags.join(","),
      deliveryDays: String(data.gig.deliveryDays)
    })).catch((requestError) => setError(getErrorMessage(requestError)));
  }, [id]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const body = {
      title: form.title,
      description: form.description,
      category: form.category,
      tags: form.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean),
      transactionMode: form.transactionMode,
      pricePaise: form.transactionMode === "swap" ? null : Math.round(Number(form.price) * 100),
      swapDescription: form.swapDescription,
      deliveryDays: Number(form.deliveryDays),
      status: form.status
    };
    try {
      if (id) await api.patch(`/gigs/${id}`, body);
      else await api.post("/gigs", body);
      notify(id ? "Gig updated successfully." : "Gig published successfully.");
      navigate("/dashboard");
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      notify(message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/dashboard" className="text-sm font-bold text-forest">← Back to dashboard</Link>
      <p className="eyebrow mt-8">{id ? "Tune up your listing" : "Put your skill out there"}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{id ? "Edit your gig" : "Create a gig"}</h1>
      <p className="mt-2 text-muted">Make it clear, friendly, and easy for another student to say yes.</p>
      <form className="mt-7 space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-8" onSubmit={submit}>
        <label className="label">Gig title<input className="field mt-1.5" name="title" value={form.title} onChange={update} required minLength={5} maxLength={100} placeholder="e.g. I’ll help you ace first-year calculus" /></label>
        <label className="label">What will you do?<textarea className="field mt-1.5 min-h-36 resize-y" name="description" value={form.description} onChange={update} required minLength={20} maxLength={3000} placeholder="Tell people what’s included, what you need from them, and what they’ll get…" /></label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="label">Category<select className="field mt-1.5" name="category" value={form.category} onChange={update}>{["Tutoring", "Design", "Writing", "Coding", "Video editing", "Notes", "Career", "Other"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="label">Delivery time<select className="field mt-1.5" name="deliveryDays" value={form.deliveryDays} onChange={update}>{[1, 2, 3, 5, 7, 14, 30].map((days) => <option value={days} key={days}>{days} day{days > 1 ? "s" : ""}</option>)}</select></label>
        </div>
        <label className="label">Tags <span className="font-normal text-muted">(comma separated)</span><input className="field mt-1.5" name="tagsText" value={form.tagsText} onChange={update} placeholder="calculus, exam prep, online" /></label>
        <label className="label">How can people work with you?<select className="field mt-1.5" name="transactionMode" value={form.transactionMode} onChange={update}><option value="paid">Paid service</option><option value="swap">Skill swap</option><option value="both">Paid or skill swap</option></select></label>
        {form.transactionMode !== "swap" && <label className="label">Price (₹)<input className="field mt-1.5" name="price" type="number" value={form.price} onChange={update} min="1" max="1000000" step="1" required /></label>}
        {form.transactionMode !== "paid" && <label className="label">What skill would you like in exchange?<textarea className="field mt-1.5 min-h-24 resize-y" name="swapDescription" value={form.swapDescription} onChange={update} required maxLength={500} placeholder="For example: calculus tutoring in exchange for poster design" /></label>}
        {id && <label className="label">Listing status<select className="field mt-1.5" name="status" value={form.status} onChange={update}><option value="active">Active</option><option value="paused">Paused</option></select></label>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex flex-wrap gap-3 border-t border-line pt-5"><button className="button-primary" disabled={busy}>{busy ? "Saving…" : id ? "Save changes" : "Publish gig"} <span>→</span></button><Link className="button-secondary" to="/dashboard">Cancel</Link></div>
      </form>
    </div>
  );
}
