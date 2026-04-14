"use client";

import { useState } from "react";
import { useToast } from "@/context/toast-context";

export default function CampaignsPage() {
  const showToast = useToast();
  const [name, setName] = useState("");
  const [chips, setChips] = useState({ wa: true, sms: false, push: false });

  function toggleChip(key: keyof typeof chips) {
    setChips((c) => ({ ...c, [key]: !c[key] }));
  }

  function sendCampaign() {
    const title = name.trim() || "Sans titre";
    showToast(`Campagne "${title}" — module envoi à brancher 🚀`);
  }

  return (
    <div className="content">
      <div className="campaigns-split">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Nouvelle campagne</div>
              <div className="card-subtitle">WhatsApp · SMS · Push Web</div>
            </div>
          </div>
          <div className="campaign-form">
            <div className="field-group">
              <label htmlFor="camp-name">Nom de la campagne</label>
              <input
                id="camp-name"
                type="text"
                placeholder="Ex: Promo Ramadan 2026"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field-group">
              <label htmlFor="camp-segment">Segment cible</label>
              <select id="camp-segment">
                <option>Tous les clients</option>
                <option>Palier Or + Platine</option>
                <option>Inactifs 30 jours</option>
                <option>Nouveaux clients</option>
                <option>Anniversaire ce mois</option>
              </select>
            </div>
            <div className="field-group">
              <label>Canal d&apos;envoi</label>
              <div className="channel-row">
                <button
                  type="button"
                  className={`channel-chip ${chips.wa ? "active" : ""}`}
                  onClick={() => toggleChip("wa")}
                >
                  📱 WhatsApp
                </button>
                <button
                  type="button"
                  className={`channel-chip ${chips.sms ? "active" : ""}`}
                  onClick={() => toggleChip("sms")}
                >
                  💬 SMS
                </button>
                <button
                  type="button"
                  className={`channel-chip ${chips.push ? "active" : ""}`}
                  onClick={() => toggleChip("push")}
                >
                  🔔 Push
                </button>
              </div>
            </div>
            <div className="field-group">
              <label htmlFor="camp-msg">Message (arabe ou français)</label>
              <textarea
                id="camp-msg"
                rows={3}
                placeholder="مرحباً {prénom}، لديك {points} نقطة. استمتع بعرض خاص! 🎁"
              />
            </div>
            <div className="field-group">
              <label htmlFor="camp-reward">Offre / Récompense liée</label>
              <select id="camp-reward">
                <option>Aucune</option>
                <option>Double points ce weekend</option>
                <option>Café offert à 500 pts</option>
                <option>-20% sur prochaine commande</option>
                <option>Badge &quot;Client VIP&quot; débloqué</option>
              </select>
            </div>
            <button type="button" className="btn btn-gold" style={{ width: "100%", padding: 12 }} onClick={sendCampaign}>
              🚀 Envoyer la campagne
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>
              Campagnes récentes
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 12,
                  background: "rgba(74,222,128,.05)",
                  border: "1px solid rgba(74,222,128,.15)",
                  borderRadius: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>Promo Aïd El Fitr</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>WhatsApp · 1,240 envoyés</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#4ADE80" }}>84% ouvert</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>il y a 3j</div>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 12,
                  background: "rgba(255,255,255,.03)",
                  border: "1px solid rgba(255,255,255,.06)",
                  borderRadius: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>Double points samedi</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>SMS + WhatsApp · 890 envoyés</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--gold)" }}>71% ouvert</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>il y a 8j</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>
              Aperçu WhatsApp
            </div>
            <div style={{ background: "#0B1415", borderRadius: 12, padding: 14, fontSize: 12 }}>
              <div
                style={{
                  background: "#005C4B",
                  borderRadius: "8px 8px 8px 2px",
                  padding: "10px 12px",
                  maxWidth: 220,
                  lineHeight: 1.5,
                }}
              >
                <div style={{ fontWeight: 600, color: "#9DE3BE", marginBottom: 4 }}>🦁 Loyallet — Café</div>
                <div style={{ color: "#E9EDEF" }}>
                  مرحباً أميرة! لديك <strong>2,840 نقطة</strong> ✨ عرض خاص هذا الأسبوع!
                </div>
                <div style={{ color: "#8696A0", fontSize: 10, textAlign: "right", marginTop: 6 }}>18:42 ✓✓</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
