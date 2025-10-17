// Application-wide constants

export const APP_NAME = 'MCP Marketing Automation';
export const APP_VERSION = '1.0.0';

// JWT Configuration
export const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-min-32-characters';
export const JWT_EXPIRES_IN = '15m';
export const REFRESH_TOKEN_EXPIRES_IN = '7d';
export const REFRESH_TOKEN_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

// Database Configuration
export const DATABASE_URL = process.env.DATABASE_URL || '';
export const DATABASE_POOL_SIZE = parseInt(process.env.DATABASE_POOL_SIZE || '20');

// Redis Configuration
export const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
export const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');
export const REDIS_PASSWORD = process.env.REDIS_PASSWORD;

// Cache TTL (in seconds)
export const CACHE_TTL = {
  SESSION: 900, // 15 minutes
  USER: 3600, // 1 hour
  METRICS: 300, // 5 minutes
  CONTENT: 1800, // 30 minutes
};

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Content Categories
export const CONTENT_CATEGORIES = {
  TOEIC: 'TOEIC',
  CERTIFICATION: 'CERTIFICATION',
} as const;

// Content Status
export const CONTENT_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  PUBLISHED: 'published',
  REJECTED: 'rejected',
} as const;

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
} as const;

// MCP Server Configuration
export const MCP_SERVER_BASE_PATH = process.env.MCP_SERVER_BASE_PATH || './mcp-servers';
export const MCP_SERVER_LOG_LEVEL = process.env.MCP_SERVER_LOG_LEVEL || 'info';

// Public routes that don't require authentication
export const PUBLIC_ROUTES = ['/login', '/register'];

// API routes that don't require authentication
export const PUBLIC_API_ROUTES = ['/api/auth/login', '/api/health'];
