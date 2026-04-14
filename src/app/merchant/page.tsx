"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import type { DashboardStats, LoyaltyCardRow } from "@/lib/types";
import { ActivityBarChart } from "@/components/merchant/ActivityBarChart";
import { activityLabel, tierFromPoints } from "@/lib/tiers";
import { useToast } from "@/context/toast-context";

export default function MerchantDashboardPage() {
  const { token } = useAuth();
  const showToast = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [topCards, setTopCards] = useState<LoyaltyCardRow[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [dash, cardsRes] = await Promise.all([
          apiFetch<DashboardStats>("/merchant/dashboard", { token }),
          apiFetch<{ data: LoyaltyCardRow[] }>("/merchant/cards?per_page=5", { token }),
        ]);
        if (!cancelled) {
          setStats(dash);
          setTopCards(cardsRes.data);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof ApiError ? e.message : "Erreur chargement");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="content">
      {err ? <p className="error-text">{err}</p> : null}

      <div className="stats-grid">
        <Link href="/merchant/clients" className="stat-card" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="stat-label">Clients actifs</div>
          <div className="stat-value" style={{ color: "var(--gold)" }}>
            {stats ? stats.active_clients.toLocaleString("fr-FR") : "—"}
          </div>
          <div className="stat-delta delta-up">↑ Base synchronisée API</div>
        </Link>
        <button
          type="button"
          className="stat-card"
          style={{ border: "none", width: "100%", textAlign: "left" }}
          onClick={() => showToast("Points / tampons cumulés sur toutes les cartes")}
        >
          <div className="stat-label">Points / tampons crédités</div>
          <div className="stat-value">{stats ? stats.points_or_stamps_issued_total.toLocaleString("fr-FR") : "—"}</div>
          <div className="stat-delta delta-up">↑ Historique transactions</div>
        </button>
        <button
          type="button"
          className="stat-card"
          style={{ border: "none", width: "100%", textAlign: "left" }}
          onClick={() => showToast("Scans = ajouts points ou tampons ce mois-ci")}
        >
          <div className="stat-label">Scans ce mois</div>
          <div className="stat-value" style={{ color: "#4ADE80" }}>
            {stats ? stats.scans_this_month.toLocaleString("fr-FR") : "—"}
          </div>
          <div className="stat-delta delta-up">↑ Activité caisse</div>
        </button>
        <button
          type="button"
          className="stat-card"
          style={{ border: "none", width: "100%", textAlign: "left" }}
          onClick={() => showToast("Indicateur business — à connecter à vos ventes")}
        >
          <div className="stat-label">CA fidélisé</div>
          <div className="stat-value">
            — <small style={{ fontSize: 14, color: "var(--muted)" }}>DT</small>
          </div>
          <div className="stat-delta delta-dn">↓ Module à brancher</div>
        </button>
      </div>

      <div className="charts-row">
        <ActivityBarChart />
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Paliers clients</div>
              <div className="card-subtitle">Distribution indicative (points)</div>
            </div>
          </div>
          <div className="donut-wrap">
            <svg className="donut-svg" width="110" height="110" viewBox="0 0 110 110" aria-hidden>
              <circle cx="55" cy="55" r="40" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="14" />
              <circle
                cx="55"
                cy="55"
                r="40"
                fill="none"
                stroke="#CD8544"
                strokeWidth="14"
                strokeDasharray="50.3 200.9"
                strokeDashoffset="-15"
                strokeLinecap="round"
              />
              <circle
                cx="55"
                cy="55"
                r="40"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="14"
                strokeDasharray="62.8 200.9"
                strokeDashoffset="-65.3"
                strokeLinecap="round"
              />
              <circle
                cx="55"
                cy="55"
                r="40"
                fill="none"
                stroke="#C9A84C"
                strokeWidth="14"
                strokeDasharray="37.7 200.9"
                strokeDashoffset="-128.1"
                strokeLinecap="round"
              />
              <circle
                cx="55"
                cy="55"
                r="40"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="14"
                strokeDasharray="12.6 200.9"
                strokeDashoffset="-165.8"
                strokeLinecap="round"
              />
              <text
                x="55"
                y="51"
                textAnchor="middle"
                fill="white"
                style={{ fontFamily: "var(--font-syne), Syne, sans-serif", fontSize: 16, fontWeight: 800 }}
              >
                {stats?.active_clients ?? "—"}
              </text>
              <text
                x="55"
                y="64"
                textAnchor="middle"
                fill="#6B6B8A"
                style={{ fontFamily: "var(--font-dm-sans), sans-serif", fontSize: 10 }}
              >
                clients
              </text>
            </svg>
            <div className="donut-legend">
              <div className="legend-item">
                <div className="legend-dot" style={{ background: "#CD8544" }} />
                Bronze <span className="legend-pct">25%</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: "#94A3B8" }} />
                Argent <span className="legend-pct">31%</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: "#C9A84C" }} />
                Or <span className="legend-pct">19%</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: "#A78BFA" }} />
                Platine <span className="legend-pct">6%</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: "rgba(255,255,255,.2)" }} />
                Nouveau <span className="legend-pct">19%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <div>
            <div className="card-title">Top clients</div>
          </div>
          <Link href="/merchant/clients" className="btn btn-ghost" style={{ textDecoration: "none" }}>
            Voir tout →
          </Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Palier</th>
              <th>Points</th>
              <th>Visites</th>
              <th>Activité</th>
            </tr>
          </thead>
          <tbody>
            {topCards.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ color: "var(--muted)" }}>
                  Aucune carte pour le moment — partagez votre QR d&apos;inscription.
                </td>
              </tr>
            ) : (
              topCards.map((c) => {
                const tier = tierFromPoints(c.points, c.program.type);
                const act = activityLabel(c.last_visit_at);
                return (
                  <tr
                    key={c.public_id}
                    onClick={() =>
                      showToast(`${c.customer.name} — ${c.points} pts · ${c.visits_count} visites`)
                    }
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
                    <td>{c.visits_count}</td>
                    <td>
                      <span className="activity-dot" style={{ background: act.dot }} /> {act.text}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
