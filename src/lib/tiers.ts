export type Tier = {
  key: string;
  label: string;
  className: string;
  icon: string;
};

export function tierFromPoints(points: number, programType: string): Tier {
  if (programType === "stamps") {
    return {
      key: "stamps",
      label: "Tampons",
      className: "tier-gold",
      icon: "✦",
    };
  }
  if (points >= 2500) {
    return { key: "platine", label: "Platine", className: "tier-platinum", icon: "✦" };
  }
  if (points >= 1500) {
    return { key: "or", label: "Or", className: "tier-gold", icon: "★" };
  }
  if (points >= 800) {
    return { key: "argent", label: "Argent", className: "tier-silver", icon: "◆" };
  }
  if (points >= 300) {
    return { key: "bronze", label: "Bronze", className: "tier-bronze", icon: "●" };
  }
  return { key: "nouveau", label: "Nouveau", className: "tier-silver", icon: "○" };
}

export function activityLabel(lastVisit: string | null): { dot: string; text: string } {
  if (!lastVisit) return { dot: "#6B6B8A", text: "—" };
  const d = new Date(lastVisit);
  const diff = Date.now() - d.getTime();
  if (diff < 86400000) return { dot: "#4ADE80", text: "Récent" };
  if (diff < 86400000 * 3) return { dot: "#FBBF24", text: "Il y a peu" };
  return { dot: "#6B6B8A", text: "Inactif" };
}
