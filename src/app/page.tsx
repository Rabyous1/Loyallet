import Link from "next/link";

export default function HomePage() {
  return (
    <div className="landing">
      <div className="logo-icon" style={{ marginBottom: 20 }}>
        🦁
      </div>
      <h1>
        Loyall<span style={{ color: "var(--gold)" }}>et</span>
      </h1>
      <p>
        Cartes de fidélité digitales, QR en magasin, et dashboard commerçant — même expérience que votre prototype, branchée
        sur l&apos;API Laravel.
      </p>
      <div className="landing-actions">
        <Link href="/login" className="btn btn-gold" style={{ textDecoration: "none" }}>
          Connexion commerçant
        </Link>
        <Link href="/register" className="btn btn-ghost" style={{ textDecoration: "none" }}>
          Créer un compte
        </Link>
        <Link href="/join/demo-cafe" className="btn btn-ghost" style={{ textDecoration: "none" }}>
          Démo client (QR)
        </Link>
      </div>
    </div>
  );
}
