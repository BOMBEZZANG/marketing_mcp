// Dashboard component types

export interface MetricsCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
}

export interface NavigationItem {
  name: string;
  href?: string;
  icon: any; // Lucide icon component
  children?: {
    name: string;
    href: string;
  }[];
}

export interface ActivityItem {
  id: string;
  type: 'content_generated' | 'content_approved' | 'content_published' | 'system_event';
  title: string;
  description: string;
  timestamp: Date;
  status?: 'success' | 'warning' | 'error' | 'info';
}

export interface QuickAction {
  title: string;
  description: string;
  icon: any;
  action: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
}

export interface ContentQueueItem {
  id: string;
  title: string;
  content: string;
  targetKeyword: string;
  category: string;
  qualityScore: number;
  suggestedImprovements: string[];
  createdAt: Date;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface AnalyticsData {
  viewsTrend: ChartDataPoint[];
  keywordPerformance: {
    keyword: string;
    views: number;
    conversions: number;
  }[];
  contentROI: {
    category: string;
    value: number;
  }[];
}
