"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/context/auth-context";

export default function RegisterPage() {
  const { registerMerchant } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== passwordConfirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      await registerMerchant({
        name,
        business_name: businessName,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      router.push("/merchant");
    } catch (err) {
      if (err instanceof ApiError && err.body && typeof err.body === "object" && err.body !== null) {
        const b = err.body as { errors?: Record<string, string[]> };
        if (b.errors) {
          const first = Object.values(b.errors).flat()[0];
          setError(first ?? err.message);
        } else {
          setError(err.message);
        }
      } else {
        setError(err instanceof ApiError ? err.message : "Inscription impossible");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="content auth-panel">
      <h1>Inscription commerçant</h1>
      <p className="muted">Créez votre espace et votre premier programme de fidélité.</p>
      <form onSubmit={onSubmit} className="campaign-form">
        <div className="field-group">
          <label htmlFor="name">Votre nom</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field-group">
          <label htmlFor="biz">Nom du commerce</label>
          <input id="biz" type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required />
        </div>
        <div className="field-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field-group">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>
        <div className="field-group">
          <label htmlFor="pc">Confirmer le mot de passe</label>
          <input
            id="pc"
            type="password"
            autoComplete="new-password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            required
          />
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit" className="btn btn-gold" style={{ width: "100%" }} disabled={loading}>
          {loading ? "…" : "Créer mon compte"}
        </button>
      </form>
      <p style={{ marginTop: 20, fontSize: 13, color: "var(--muted)" }}>
        Déjà inscrit ?{" "}
        <Link href="/login" style={{ color: "var(--gold)" }}>
          Connexion
        </Link>
      </p>
      </div>
    </div>
  );
}
