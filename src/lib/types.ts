export type AuthUser = {
  id: number;
  name: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone: string | null;
  role: string;
  merchant: {
    id: number;
    business_name: string;
    plan: string;
    join_slug: string;
  } | null;
};

export type LoyaltyProgram = {
  id: number;
  name: string;
  type: "points" | "stamps";
  primary_color: string;
  secondary_color: string;
  logo_path: string | null;
  reward_title: string | null;
  stamps_required: number | null;
  reward_cost_points: number | null;
  points_per_visit: number;
  is_active: boolean;
};

export type LoyaltyCardRow = {
  public_id: string;
  points: number;
  stamps: number;
  visits_count: number;
  last_visit_at: string | null;
  program: { id: number; name: string; type: string };
  customer: { name: string; email: string; phone: string | null };
};

export type DashboardStats = {
  active_clients: number;
  points_or_stamps_issued_total: number;
  scans_this_month: number;
};

export type JoinProgramResponse = {
  merchant: { business_name: string; join_slug: string };
  program: LoyaltyProgram;
};
