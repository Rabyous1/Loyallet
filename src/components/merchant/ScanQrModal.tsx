"use client";

import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function ScanQrModal({ open, onClose }: Props) {
  const { token } = useAuth();
  const showToast = useToast();
  const [publicId, setPublicId] = useState("");
  const [action, setAction] = useState<"add_points" | "add_stamp" | "redeem">("add_points");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const body: Record<string, unknown> = {
        public_id: publicId.trim(),
        action,
      };
      if (action === "add_points" && amount.trim()) {
        body.amount = Number(amount);
      }
      await apiFetch("/merchant/cards/scan", {
        method: "POST",
        token,
        body: JSON.stringify(body),
      });
      showToast("Carte mise à jour ✓");
      setPublicId("");
      setAmount("");
      onClose();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Échec du scan";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scan-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="scan-title">Scanner une carte</h3>
        <p className="card-subtitle" style={{ marginBottom: 16 }}>
          Saisissez le <code style={{ color: "var(--gold)" }}>public_id</code> (UUID) affiché sur la carte client.
        </p>
        <form onSubmit={handleSubmit} className="campaign-form">
          <div className="field-group">
            <label htmlFor="pid">Identifiant carte (UUID)</label>
            <input
              id="pid"
              type="text"
              value={publicId}
              onChange={(e) => setPublicId(e.target.value)}
              required
              autoComplete="off"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            />
          </div>
          <div className="field-group">
            <label htmlFor="act">Action</label>
            <select id="act" value={action} onChange={(e) => setAction(e.target.value as typeof action)}>
              <option value="add_points">Ajouter des points</option>
              <option value="add_stamp">Ajouter un tampon</option>
              <option value="redeem">Utiliser récompense</option>
            </select>
          </div>
          {action === "add_points" ? (
            <div className="field-group">
              <label htmlFor="amt">Points (vide = défaut programme)</label>
              <input
                id="amt"
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="ex: 50"
              />
            </div>
          ) : null}
          {error ? <p className="error-text">{error}</p> : null}
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-gold" disabled={loading}>
              {loading ? "…" : "Valider"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
