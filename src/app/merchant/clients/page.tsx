"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import type { LoyaltyCardRow } from "@/lib/types";
import { tierFromPoints } from "@/lib/tiers";
import { useToast } from "@/context/toast-context";

export default function ClientsPage() {
  const { token } = useAuth();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("");
  const [rows, setRows] = useState<LoyaltyCardRow[]>([]);
  const [meta, setMeta] = useState({ total: 0, current_page: 1, last_page: 1 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ per_page: "50" });
      if (search.trim()) q.set("search", search.trim());
      const res = await apiFetch<{
        data: LoyaltyCardRow[];
        meta: { total: number; current_page: number; last_page: number };
      }>(`/merchant/cards?${q}`, { token });
      setRows(res.data);
      setMeta({
        total: res.meta.total,
        current_page: res.meta.current_page,
        last_page: res.meta.last_page,
      });
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : "Erreur liste clients");
    } finally {
      setLoading(false);
    }
  }, [token, search, showToast]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const filtered = tierFilter
    ? rows.filter((c) => tierFromPoints(c.points, c.program.type).label === tierFilter)
    : rows;

  return (
    <div className="content">
      <div className="flex-row" style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="🔍  Rechercher un client..."
          style={{ flex: 1, maxWidth: 320 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
          <option value="">Tous les paliers</option>
          <option>Platine</option>
          <option>Or</option>
          <option>Argent</option>
          <option>Bronze</option>
          <option>Nouveau</option>
        </select>
        <button type="button" className="btn btn-ghost" onClick={() => showToast("Export CSV — endpoint à ajouter")}>
          📥 Export CSV
        </button>
        <button type="button" className="btn btn-gold" onClick={() => showToast("Ajout manuel — utilisez le QR client")}>
          + Ajouter client
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Palier</th>
              <th>Points</th>
              <th>Dernière visite</th>
              <th>Programme</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ color: "var(--muted)" }}>
                  Chargement…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ color: "var(--muted)" }}>
                  Aucun résultat
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const tier = tierFromPoints(c.points, c.program.type);
                const visit = c.last_visit_at
                  ? new Date(c.last_visit_at).toLocaleString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—";
                return (
                  <tr
                    key={c.public_id}
                    onClick={() => showToast(`${c.customer.name} — ${c.public_id}`)}
                  >
                    <td>
                      <div className="td-name">{c.customer.name}</div>
                      <div className="td-sub">{c.customer.phone ?? c.customer.email}</div>
                    </td>
                    <td>
                      <span className={`tier-badge ${tier.className}`}>
                        {tier.icon} {tier.label}
                      </span>
                    </td>
                    <td className="pts">{c.points.toLocaleString("fr-FR")}</td>
                    <td style={{ fontSize: 12, color: "var(--muted)" }}>{visit}</td>
                    <td style={{ fontSize: 12 }}>{c.program.name}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ fontSize: 11, padding: "5px 10px" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          showToast(`ID carte : ${c.public_id}`);
                        }}
                      >
                        📋 ID
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p style={{ marginTop: 12, fontSize: 12, color: "var(--muted)" }}>
        {meta.total} client(s) — page {meta.current_page}/{meta.last_page}
      </p>
    </div>
  );
}
