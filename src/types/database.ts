// Database types for PostgreSQL schema

export interface User {
  id: string;
  email: string;
  username: string;
  password_hash: string;
  role: 'admin' | 'editor' | 'viewer';
  is_active: boolean;
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: string;
  user_id: string;
  refresh_token: string;
  expires_at: Date;
  created_at: Date;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  category: 'TOEIC' | 'CERTIFICATION' | string;
  sub_category: string | null;
  status: 'draft' | 'pending' | 'approved' | 'published' | 'rejected';
  author_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  source: string;
  message: string;
  metadata: Record<string, any> | null;
  created_at: Date;
}

export interface MCPServer {
  id: string;
  server_name: string;
  server_type: string;
  status: 'active' | 'inactive' | 'error';
  last_heartbeat: Date | null;
  configuration: Record<string, any> | null;
  created_at: Date;
  updated_at: Date;
}

export interface Keyword {
  id: string;
  keyword: string;
  search_volume: number | null;
  competition_level: 'low' | 'medium' | 'high' | null;
  avg_cpc: number | null;
  trend: 'rising' | 'stable' | 'declining' | null;
  last_used: Date | null;
  performance_score: number | null;
  created_at: Date;
}

export interface AppRevenue {
  id: string;
  app_id: string;
  app_name: string;
  date: Date;
  revenue: number | null;
  installs: number | null;
  active_users: number | null;
  created_at: Date;
}

export interface Campaign {
  id: string;
  name: string;
  target_app_id: string | null;
  start_date: Date;
  end_date: Date | null;
  daily_post_target: number;
  keywords: string[];
  status: 'active' | 'paused' | 'completed';
  created_at: Date;
}

export interface GenerationHistory {
  id: string;
  blog_post_id: string | null;
  prompt: string;
  model_used: string | null;
  generation_time: number | null;
  cost: number | null;
  quality_score: number | null;
  created_at: Date;
}
