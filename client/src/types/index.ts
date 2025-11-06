export interface User {
  id: number;
  email: string;
  username: string;
  points: number;
  is_admin: boolean;
}

export interface Offer {
  id: number;
  title: string;
  description: string;
  reward_points: number;
  category: string;
  action_type: string;
  action_url: string | null;
  image_url: string | null;
  is_active: boolean;
  max_completions: number | null;
  current_completions: number;
  created_at: string;
  updated_at: string;
}

export interface Partner {
  id: number;
  user_id: number;
  api_key: string;
  name: string;
  website_url: string;
  description: string | null;
  revenue_share: number;
  total_revenue: number;
  total_completions: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  partner: Partner;
  total_completions: number;
  total_revenue: number;
  partner_revenue: number;
  platform_revenue: number;
  unique_users: number;
  recent_completions: any[];
}
