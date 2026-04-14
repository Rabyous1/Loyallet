"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { JoinProgramResponse } from "@/lib/types";

export default function JoinPage() {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params.slug === "string" ? params.slug : "";
  const [info, setInfo] = useState<JoinProgramResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<JoinProgramResponse>(`/join/${encodeURIComponent(slug)}`);
        if (!cancelled) setInfo(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : "Lien invalide");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/join/${encodeURIComponent(slug)}/enroll`, {
        method: "POST",
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
        }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Inscription impossible");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="landing">
        <p style={{ color: "var(--muted)" }}>Chargement du programme…</p>
      </div>
    );
  }

  if (error && !info) {
    return (
      <div className="landing">
        <h1>Lien expiré ou inconnu</h1>
        <p className="muted">{error}</p>
        <Link href="/" className="btn btn-gold" style={{ marginTop: 16, textDecoration: "none" }}>
          Accueil
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="landing">
        <div className="logo-icon" style={{ marginBottom: 16 }}>
          🦁
        </div>
        <h1>Merci !</h1>
        <p className="muted">
          Votre carte de fidélité est prête. Ajoutez-la à votre wallet (liens fournis par l&apos;API) ou présentez votre QR
          en magasin.
        </p>
        <button type="button" className="btn btn-gold" style={{ marginTop: 12 }} onClick={() => router.push("/")}>
          Fermer
        </button>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="content auth-panel">
      <div className="logo-mark" style={{ marginBottom: 20 }}>
        <div className="logo-icon">🦁</div>
        <div>
          <div className="logo-text">
            Loyall<span>et</span>
          </div>
          <div className="logo-sub">{info?.merchant.business_name}</div>
        </div>
      </div>
      <h1 style={{ fontSize: 20 }}>{info?.program.name}</h1>
      <p className="muted">
        Renseignez vos coordonnées pour recevoir votre carte {info?.program.type === "stamps" ? "à tampons" : "à points"}.
      </p>
      <form onSubmit={onSubmit} className="campaign-form">
        <div className="field-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div>
            <label htmlFor="fn">Prénom</label>
            <input id="fn" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="ln">Nom</label>
            <input id="ln" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          </div>
        </div>
        <div className="field-group">
          <label htmlFor="em">Email</label>
          <input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field-group">
          <label htmlFor="ph">Téléphone</label>
          <input id="ph" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit" className="btn btn-gold" style={{ width: "100%" }} disabled={submitting}>
          {submitting ? "…" : "Obtenir ma carte"}
        </button>
      </form>
      <p style={{ marginTop: 16, fontSize: 12, color: "var(--muted)" }}>
        <Link href="/" style={{ color: "var(--muted)" }}>
          ← Accueil Loyallet
        </Link>
      </p>
      </div>
    </div>
  );
}
