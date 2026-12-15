import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { getErrorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const [params] = useSearchParams();
  const [creating, setCreating] = useState(params.get("create") === "1");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", collegeName: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { notify } = useToast();

  if (user) return <Navigate to="/dashboard" replace />;
  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { name, email, password, role, collegeName } = form;
      if (creating) await register({ name, email, password, role, collegeName });
      else await login({ email, password });
      notify(creating ? "Your account is ready." : "Welcome back.");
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
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-soft md:grid-cols-2">
      <div className="relative hidden min-h-[570px] flex-col justify-between overflow-hidden bg-forest p-10 text-white md:flex">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[40px] border-white/10" />
        <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-lime" />
        <span className="relative text-sm font-semibold uppercase tracking-[.2em] text-lime">Your campus, your marketplace</span>
        <div className="relative">
          <p className="mb-5 text-5xl font-bold leading-[1.05] tracking-tight">Make your<br />next skill<br /><span className="text-lime">count.</span></p>
          <p className="max-w-sm text-white/75">Find trusted student talent, earn from what you know, or swap skills with someone on campus.</p>
        </div>
        <span className="relative text-sm text-white/70">A little help goes a long way.</span>
      </div>
      <div className="p-7 sm:p-10 md:p-12">
        <Link className="text-sm font-bold text-forest" to="/">← Back to explore</Link>
        <h1 className="mt-10 text-3xl font-bold tracking-tight">{creating ? "Join your campus" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-muted">{creating ? "Create your free student account." : "Sign in to pick up where you left off."}</p>
        <form className="mt-8 space-y-4" onSubmit={submit}>
          {creating && <>
            <label className="label">Full name<input className="field mt-1.5" name="name" autoComplete="name" value={form.name} onChange={change} required minLength={2} maxLength={60} /></label>
            <label className="label">I’m joining as
              <select className="field mt-1.5" name="role" value={form.role} onChange={change}>
                <option value="student">Student — I’m looking for help</option>
                <option value="freelancer">Freelancer — I offer services</option>
              </select>
            </label>
            <label className="label">College name <span className="font-normal text-muted">(optional)</span><input className="field mt-1.5" name="collegeName" value={form.collegeName} onChange={change} maxLength={100} /></label>
          </>}
          <label className="label">Email<input className="field mt-1.5" name="email" type="email" autoComplete="email" value={form.email} onChange={change} required maxLength={254} /></label>
          <label className="label">Password<input className="field mt-1.5" name="password" type="password" autoComplete={creating ? "new-password" : "current-password"} value={form.password} onChange={change} required minLength={8} maxLength={72} /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button className="button-primary w-full justify-center !py-3" disabled={busy}>{busy ? "One moment…" : creating ? "Create account" : "Log in"} <span aria-hidden="true">→</span></button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          {creating ? "Already have an account?" : "New around here?"}{" "}
          <button className="font-bold text-forest hover:underline" onClick={() => { setCreating(!creating); setError(""); }}>
            {creating ? "Log in" : "Create an account"}
          </button>
        </p>
      </div>
    </div>
  );
}
