// API request and response types

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    username: string;
    role: string;
  };
}

export interface ApiError {
  error: string;
  details?: any;
}

export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  checks: {
    database: boolean;
    redis: boolean;
    mcp_servers: Record<string, boolean>;
  };
}

export interface MCPServerStatus {
  name: string;
  status: 'running' | 'stopped';
  uptime?: number;
  last_heartbeat?: string;
}

export interface ContentGenerationRequest {
  keyword: string;
  category: string;
  targetAppId?: string;
}

export interface ContentApprovalRequest {
  approved: boolean;
  feedback?: string;
}

export interface MetricsData {
  todayPosts: number;
  pendingApproval: number;
  totalViews: number;
  activeCampaigns: number;
  revenueImpact?: number;
}

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };
