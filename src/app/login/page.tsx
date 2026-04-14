"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/context/auth-context";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push("/merchant");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Connexion impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="content auth-panel">
        <h1>Connexion</h1>
        <p className="muted">Accès espace commerçant Loyallet.</p>
        <form onSubmit={onSubmit} className="campaign-form">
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" className="btn btn-gold" style={{ width: "100%" }} disabled={loading}>
            {loading ? "…" : "Se connecter"}
          </button>
        </form>
        <p style={{ marginTop: 20, fontSize: 13, color: "var(--muted)" }}>
          Pas encore de compte ?{" "}
          <Link href="/register" style={{ color: "var(--gold)" }}>
            S&apos;inscrire
          </Link>{" "}
          ·{" "}
          <Link href="/" style={{ color: "var(--muted)" }}>
            Accueil
          </Link>
        </p>
      </div>
    </div>
  );
}
