"use client";

import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import type { LoyaltyCardRow, LoyaltyProgram } from "@/lib/types";
import { tierFromPoints } from "@/lib/tiers";
import { useToast } from "@/context/toast-context";

type QrResponse = {
  join_url: string;
  qr_png_base64: string;
  program: LoyaltyProgram;
};

export default function CardPage() {
  const { token, user } = useAuth();
  const showToast = useToast();
  const [program, setProgram] = useState<LoyaltyProgram | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [joinUrl, setJoinUrl] = useState<string>("");
  const [sample, setSample] = useState<LoyaltyCardRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [qrSec, setQrSec] = useState(28);

  const [form, setForm] = useState({
    name: "",
    type: "points" as "points" | "stamps",
    primary_color: "#C9A84C",
    secondary_color: "#8B6914",
    reward_title: "",
    stamps_required: 10,
    reward_cost_points: 500,
    points_per_visit: 50,
  });

  useEffect(() => {
    const id = setInterval(() => {
      setQrSec((s) => {
        if (s <= 1) return 30;
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const programs = await apiFetch<{ data: LoyaltyProgram[] }>("/merchant/programs", { token });
        const p = programs.data[0];
        if (!p || cancelled) return;
        setProgram(p);
        setForm({
          name: p.name,
          type: p.type,
          primary_color: p.primary_color,
          secondary_color: p.secondary_color,
          reward_title: p.reward_title ?? "",
          stamps_required: p.stamps_required ?? 10,
          reward_cost_points: p.reward_cost_points ?? 500,
          points_per_visit: p.points_per_visit,
        });
        const qrRes = await apiFetch<QrResponse>(`/merchant/programs/${p.id}/qr`, { token });
        if (!cancelled) {
          setQr(qrRes.qr_png_base64);
          setJoinUrl(qrRes.join_url);
        }
        const cards = await apiFetch<{ data: LoyaltyCardRow[] }>("/merchant/cards?per_page=1", { token });
        if (!cancelled && cards.data[0]) setSample(cards.data[0]);
      } catch (e) {
        if (!cancelled) showToast(e instanceof ApiError ? e.message : "Erreur chargement");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, showToast]);

  async function saveProgram(e: React.FormEvent) {
    e.preventDefault();
    if (!program) return;
    setSaving(true);
    try {
      await apiFetch(`/merchant/programs/${program.id}`, {
        method: "PATCH",
        token,
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          primary_color: form.primary_color,
          secondary_color: form.secondary_color,
          reward_title: form.reward_title || null,
          stamps_required: form.type === "stamps" ? form.stamps_required : null,
          reward_cost_points: form.type === "points" ? form.reward_cost_points : null,
          points_per_visit: form.points_per_visit,
        }),
      });
      const qrRes = await apiFetch<QrResponse>(`/merchant/programs/${program.id}/qr`, { token });
      setQr(qrRes.qr_png_base64);
      setJoinUrl(qrRes.join_url);
      setProgram(qrRes.program);
      showToast("Programme enregistré ✓");
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Échec enregistrement");
    } finally {
      setSaving(false);
    }
  }

  const business = user?.merchant?.business_name ?? "Votre commerce";
  const tier = sample ? tierFromPoints(sample.points, sample.program.type) : null;
  const displayName = sample?.customer.name ?? "CLIENT";
  const displayPts = sample?.points ?? 2840;
  const displayVisits = sample?.visits_count ?? 14;
  const unit = program?.type === "stamps" ? "tampons" : "pts";
  const balance = program?.type === "stamps" ? (sample?.stamps ?? 0) : displayPts;

  return (
    <div className="content" style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <div style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ fontSize: 18, marginBottom: 4 }}>
            Carte de fidélité digitale
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>Aperçu + personnalisation du programme</div>
        </div>

        <div
          className="loyalty-card"
          style={{
            borderColor: `${form.primary_color}55`,
            background: `linear-gradient(135deg, var(--ink3) 0%, #1E1E2E 50%, #121218 100%)`,
          }}
        >
          <div
            className="card-chip"
            style={{
              background: `linear-gradient(135deg, ${form.primary_color}, ${form.secondary_color})`,
            }}
          />
          <div className="card-brand" style={{ color: form.primary_color }}>
            LOYALLET ✦ {business.toUpperCase().slice(0, 18)}
          </div>
          <div className="card-pts-label">
            {program?.type === "stamps" ? "Tampons accumulés" : "Points accumulés"}
          </div>
          <div className="card-pts">
            {balance.toLocaleString("fr-FR")} <span>{unit}</span>
          </div>
          <div className="prog-wrap">
            <div className="prog-labels">
              <span>{tier ? `${tier.label} → récompense` : "Progression"}</span>
              <span>
                {program?.type === "points"
                  ? `${form.reward_cost_points} pts`
                  : `${form.stamps_required} tampons`}
              </span>
            </div>
            <div className="prog-track">
              <div
                className="prog-fill"
                style={{
                  width: `${Math.min(
                    100,
                    program?.type === "points"
                      ? (displayPts / Math.max(form.reward_cost_points, 1)) * 50
                      : ((sample?.stamps ?? 0) / Math.max(form.stamps_required, 1)) * 100,
                  )}%`,
                  background: `linear-gradient(90deg, ${form.secondary_color}, ${form.primary_color})`,
                }}
              />
            </div>
          </div>
          <div className="card-footer">
            <div className="card-name">{displayName.toUpperCase()}</div>
            <div
              className="card-tier-badge"
              style={{
                background: `linear-gradient(135deg, ${form.primary_color}, ${form.secondary_color})`,
              }}
            >
              {tier ? `${tier.icon} ${tier.label.toUpperCase()}` : "★ OR"}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}>
              <span style={{ color: "var(--muted)" }}>Récompense</span>
              <span style={{ color: "var(--gold)", fontWeight: 600 }}>{form.reward_title || "—"}</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Visites enregistrées : <strong style={{ color: "var(--white)" }}>{displayVisits}</strong>
              {sample ? ` · ${sample.customer.email}` : null}
            </div>
          </div>

          <form className="card" style={{ padding: 16 }} onSubmit={saveProgram}>
            <div className="card-title" style={{ marginBottom: 12 }}>
              Personnaliser le programme
            </div>
            {loading ? (
              <p style={{ color: "var(--muted)" }}>Chargement…</p>
            ) : (
              <div className="campaign-form">
                <div className="field-group">
                  <label htmlFor="pname">Nom du programme</label>
                  <input
                    id="pname"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="ptype">Type</label>
                  <select
                    id="ptype"
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as "points" | "stamps" }))}
                  >
                    <option value="points">Points</option>
                    <option value="stamps">Tampons</option>
                  </select>
                </div>
                <div className="field-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <label htmlFor="pc1">Couleur principale</label>
                    <input
                      id="pc1"
                      type="text"
                      value={form.primary_color}
                      onChange={(e) => setForm((f) => ({ ...f, primary_color: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label htmlFor="pc2">Couleur secondaire</label>
                    <input
                      id="pc2"
                      type="text"
                      value={form.secondary_color}
                      onChange={(e) => setForm((f) => ({ ...f, secondary_color: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="field-group">
                  <label htmlFor="rw">Titre récompense</label>
                  <input
                    id="rw"
                    type="text"
                    value={form.reward_title}
                    onChange={(e) => setForm((f) => ({ ...f, reward_title: e.target.value }))}
                    placeholder="ex: Café offert"
                  />
                </div>
                {form.type === "stamps" ? (
                  <div className="field-group">
                    <label htmlFor="sr">Tampons pour récompense</label>
                    <input
                      id="sr"
                      type="number"
                      min={1}
                      value={form.stamps_required}
                      onChange={(e) => setForm((f) => ({ ...f, stamps_required: Number(e.target.value) }))}
                    />
                  </div>
                ) : (
                  <div className="field-group">
                    <label htmlFor="cp">Coût en points (échange)</label>
                    <input
                      id="cp"
                      type="number"
                      min={1}
                      value={form.reward_cost_points}
                      onChange={(e) => setForm((f) => ({ ...f, reward_cost_points: Number(e.target.value) }))}
                    />
                  </div>
                )}
                <div className="field-group">
                  <label htmlFor="ppv">Points par visite (mode points)</label>
                  <input
                    id="ppv"
                    type="number"
                    min={1}
                    value={form.points_per_visit}
                    onChange={(e) => setForm((f) => ({ ...f, points_per_visit: Number(e.target.value) }))}
                  />
                </div>
                <button type="submit" className="btn btn-gold" style={{ width: "100%" }} disabled={saving}>
                  {saving ? "…" : "Enregistrer"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 280 }}>
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>
            QR Code d&apos;inscription (magasin)
          </div>
          <div className="qr-box">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`data:image/png;base64,${qr}`} alt="QR inscription" width={200} height={200} />
            ) : (
              <span style={{ color: "#333" }}>{loading ? "Génération…" : "—"}</span>
            )}
          </div>
          <div style={{ textAlign: "center", marginTop: 12 }}>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>
              Lien :{" "}
              <span style={{ color: "var(--gold)", fontWeight: 600, wordBreak: "break-all" }}>{joinUrl || "—"}</span>
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
              Rafraîchissement conseillé <span style={{ color: "var(--gold)", fontWeight: 600 }}>{qrSec}s</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: "100%", marginTop: 12 }}
            onClick={() => {
              if (joinUrl) void navigator.clipboard.writeText(joinUrl);
              showToast(joinUrl ? "Lien copié 📋" : "Pas de lien");
            }}
          >
            📋 Copier le lien d&apos;inscription
          </button>
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>
            Apple & Google Wallet (mock API)
          </div>
          <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
            Les URLs renvoyées après inscription client pointent vers les endpoints mock du backend.
          </p>
          <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={() => showToast("Voir backend /api/v1/wallet/...")}>
            Documentation API wallet
          </button>
        </div>
      </div>
    </div>
  );
}
