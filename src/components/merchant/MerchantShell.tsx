"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";
import {
  IconAnalytics,
  IconCampaigns,
  IconCard,
  IconClients,
  IconOverview,
  IconRewards,
} from "@/components/merchant/nav-icons";
import { ScanQrModal } from "@/components/merchant/ScanQrModal";

const titles: Record<string, string> = {
  "/merchant": "Vue d'ensemble",
  "/merchant/clients": "Clients CRM",
  "/merchant/campaigns": "Campagnes Marketing",
  "/merchant/card": "Carte de Fidélité",
};

function initials(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return "?";
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

export function MerchantShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, ready, user, logout } = useAuth();
  const showToast = useToast();
  const [scanOpen, setScanOpen] = useState(false);

  useEffect(() => {
    if (ready && !token) router.replace("/login");
  }, [ready, token, router]);

  const title = useMemo(() => titles[pathname] ?? "Loyallet", [pathname]);

  if (!ready || !token || !user) {
    return (
      <div className="landing">
        <p style={{ color: "var(--muted)" }}>Chargement…</p>
      </div>
    );
  }

  if (user.role !== "merchant" || !user.merchant) {
    return (
      <div className="landing">
        <h1>Accès commerçant</h1>
        <p>Ce compte n&apos;est pas un profil commerçant.</p>
        <Link href="/" className="btn btn-gold" style={{ marginTop: 16 }}>
          Retour
        </Link>
      </div>
    );
  }

  const m = user.merchant;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <Link href="/merchant" className="logo-mark" style={{ textDecoration: "none", color: "inherit" }}>
            <div className="logo-icon">🦁</div>
            <div>
              <div className="logo-text">
                Loyall<span>et</span>
              </div>
              <div className="logo-sub">Fidélisation</div>
            </div>
          </Link>
        </div>

        <div className="nav-section">
          <div className="nav-label">Principal</div>
          <Link href="/merchant" className={`nav-item ${pathname === "/merchant" ? "active" : ""}`}>
            <IconOverview />
            Vue d&apos;ensemble
          </Link>
          <Link
            href="/merchant/clients"
            className={`nav-item ${pathname === "/merchant/clients" ? "active" : ""}`}
          >
            <IconClients />
            Clients CRM
          </Link>
          <Link
            href="/merchant/campaigns"
            className={`nav-item ${pathname === "/merchant/campaigns" ? "active" : ""}`}
          >
            <IconCampaigns />
            Campagnes
          </Link>
          <Link href="/merchant/card" className={`nav-item ${pathname === "/merchant/card" ? "active" : ""}`}>
            <IconCard />
            Carte Client
          </Link>
        </div>

        <div className="nav-section" style={{ marginTop: 8 }}>
          <div className="nav-label">Paramètres</div>
          <Link href="/merchant/card" className="nav-item">
            <IconRewards />
            Récompenses
          </Link>
          <button
            type="button"
            className="nav-item"
            onClick={() => showToast("Export CSV — à brancher sur l’API")}
          >
            <IconAnalytics />
            Analytics
          </button>
        </div>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="merchant-card"
            style={{ width: "100%", border: "none" }}
            onClick={async () => {
              await logout();
              showToast("Déconnecté");
              router.push("/");
            }}
          >
            <div className="merchant-avatar">{initials(m.business_name)}</div>
            <div style={{ textAlign: "left" }}>
              <div className="merchant-name">{m.business_name}</div>
              <div className="merchant-plan">✦ Plan {m.plan}</div>
            </div>
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <div className="topbar-title">{title}</div>
          </div>
          <div className="topbar-right">
            <span className="topbar-badge">🇹🇳 Arabe / Français</span>
            <button type="button" className="btn btn-ghost" onClick={() => setScanOpen(true)}>
              Scanner QR
            </button>
            <Link href="/merchant/campaigns" className="btn btn-gold" style={{ textDecoration: "none" }}>
              + Campagne
            </Link>
          </div>
        </div>
        {children}
      </main>

      <ScanQrModal open={scanOpen} onClose={() => setScanOpen(false)} />
    </div>
  );
}
