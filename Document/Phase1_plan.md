# Phase 1: Foundation Development Requirements

## 1. Overview

### Phase 1 Objectives
Build the foundational infrastructure for the MCP Marketing Automation Platform, including Next.js dashboard setup, database configuration, basic MCP server architecture, and authentication system.

### Duration
**2 weeks (10 business days)**

### Deliverables Checklist
- [ ] Next.js 14+ project with TypeScript configuration
- [ ] Basic dashboard UI with navigation and layout
- [ ] PostgreSQL database with complete schema
- [ ] Redis cache setup
- [ ] Basic MCP server infrastructure with hello-world example
- [ ] JWT-based authentication system
- [ ] Development environment setup documentation
- [ ] Unit tests for critical components

## 2. Project Setup

### 2.1 Initialize Next.js Project

```bash
# Commands to execute
npx create-next-app@latest marketing-mcp-dashboard --typescript --tailwind --app
cd marketing-mcp-dashboard

# Install required dependencies
npm install @tanstack/react-query axios dayjs zustand
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-tabs
npm install lucide-react recharts
npm install class-variance-authority clsx tailwind-merge
npm install react-hook-form @hookform/resolvers zod
npm install next-auth bcryptjs jsonwebtoken
npm install @modelcontextprotocol/sdk

# Dev dependencies
npm install -D @types/node @types/bcryptjs @types/jsonwebtoken
npm install -D prettier eslint-config-prettier husky lint-staged
npm install -D @testing-library/react @testing-library/jest-dom jest
```

### 2.2 Project Structure

```
marketing-mcp-dashboard/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── content/
│   │   │   ├── queue/
│   │   │   │   └── page.tsx
│   │   │   └── published/
│   │   │       └── page.tsx
│   │   ├── analytics/
│   │   │   └── page.tsx
│   │   ├── campaigns/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   └── mcp/
│   │       └── servers/
│   │           └── page.tsx
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   └── verify/
│   │   │       └── route.ts
│   │   ├── health/
│   │   │   └── route.ts
│   │   └── mcp/
│   │       └── status/
│   │           └── route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── tabs.tsx
│   │   ├── toast.tsx
│   │   └── table.tsx
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── sidebar.tsx
│   │   ├── footer.tsx
│   │   └── navigation.tsx
│   ├── dashboard/
│   │   ├── metrics-card.tsx
│   │   ├── recent-activity.tsx
│   │   └── quick-actions.tsx
│   └── auth/
│       ├── login-form.tsx
│       ├── auth-guard.tsx
│       └── user-menu.tsx
├── lib/
│   ├── auth/
│   │   ├── jwt.ts
│   │   ├── middleware.ts
│   │   └── session.ts
│   ├── db/
│   │   ├── client.ts
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── redis/
│   │   └── client.ts
│   ├── mcp/
│   │   ├── server.ts
│   │   └── types.ts
│   └── utils/
│       ├── api.ts
│       ├── constants.ts
│       └── helpers.ts
├── hooks/
│   ├── use-auth.ts
│   ├── use-toast.ts
│   └── use-api.ts
├── stores/
│   ├── auth-store.ts
│   └── dashboard-store.ts
├── types/
│   ├── api.ts
│   ├── database.ts
│   └── dashboard.ts
├── mcp-servers/
│   ├── base-server/
│   │   ├── package.json
│   │   ├── index.ts
│   │   └── tools.ts
│   └── README.md
├── docker/
│   ├── Dockerfile.dev
│   └── docker-compose.yml
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .env.local
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 3. Database Configuration

### 3.1 PostgreSQL Setup

```sql
-- migrations/001_initial_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table for authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'editor',
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table for JWT refresh tokens
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Blog posts table (basic version for Phase 1)
CREATE TABLE blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    sub_category VARCHAR(50),
    status VARCHAR(20) DEFAULT 'draft',
    author_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System logs table
CREATE TABLE system_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    level VARCHAR(20) NOT NULL,
    source VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- MCP server status table
CREATE TABLE mcp_servers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    server_name VARCHAR(100) UNIQUE NOT NULL,
    server_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'inactive',
    last_heartbeat TIMESTAMP,
    configuration JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_blog_posts_status ON blog_posts(status);
CREATE INDEX idx_blog_posts_category ON blog_posts(category);
CREATE INDEX idx_system_logs_created_at ON system_logs(created_at DESC);
CREATE INDEX idx_mcp_servers_status ON mcp_servers(status);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON blog_posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mcp_servers_updated_at BEFORE UPDATE ON mcp_servers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 3.2 Database Connection Configuration

```typescript
// lib/db/client.ts
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = drizzle(pool, { schema });

// Health check function
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}
```

### 3.3 Redis Configuration

```typescript
// lib/redis/client.ts
import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on('connect', () => {
  console.log('Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('Redis connection error:', err);
});

export default redis;

// Cache helper functions
export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  },

  async set(key: string, value: any, ttl?: number): Promise<void> {
    const stringValue = JSON.stringify(value);
    if (ttl) {
      await redis.setex(key, ttl, stringValue);
    } else {
      await redis.set(key, stringValue);
    }
  },

  async delete(key: string): Promise<void> {
    await redis.del(key);
  },

  async flush(): Promise<void> {
    await redis.flushdb();
  }
};
```

## 4. Authentication System

### 4.1 JWT Implementation

```typescript
// lib/auth/jwt.ts
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRES_IN = '15m';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function generateAccessToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function generateRefreshToken(): string {
  return nanoid(32);
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}

export function decodeToken(token: string): JWTPayload | null {
  try {
    return jwt.decode(token) as JWTPayload;
  } catch {
    return null;
  }
}
```

### 4.2 Authentication Middleware

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/auth/jwt';

const publicPaths = ['/login', '/register', '/api/auth/login', '/api/health'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip authentication for public paths
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Check for access token
  const token = request.cookies.get('access_token')?.value;
  
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const payload = verifyAccessToken(token);
    
    // Add user info to headers for API routes
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId);
    requestHeaders.set('x-user-role', payload.role);
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    // Token is invalid or expired
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

### 4.3 Authentication API Routes

```typescript
// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db/client';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth/jwt';
import { cache } from '@/lib/redis/client';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    // Find user in database
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user || !user.is_active) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    
    const refreshToken = generateRefreshToken();

    // Store refresh token in database
    await db.insert(sessions).values({
      user_id: user.id,
      refresh_token: refreshToken,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    // Update last login
    await db.update(users)
      .set({ last_login: new Date() })
      .where(eq(users.id, user.id));

    // Cache user session
    await cache.set(`session:${user.id}`, {
      userId: user.id,
      email: user.email,
      role: user.role,
    }, 900); // 15 minutes

    // Set cookies
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });

    response.cookies.set('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 900, // 15 minutes
    });

    response.cookies.set('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 604800, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## 5. Basic Dashboard UI

### 5.1 Layout Component

```tsx
// app/(dashboard)/layout.tsx
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

### 5.2 Sidebar Navigation

```tsx
// components/layout/sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Megaphone,
  Settings,
  Server,
  LogOut,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { 
    name: 'Content', 
    icon: FileText,
    children: [
      { name: 'Queue', href: '/content/queue' },
      { name: 'Published', href: '/content/published' },
    ],
  },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Campaigns', href: '/campaigns', icon: Megaphone },
  { name: 'MCP Servers', href: '/mcp/servers', icon: Server },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col w-64 bg-white border-r">
      <div className="flex items-center justify-center h-16 border-b">
        <h1 className="text-xl font-bold">MCP Marketing</h1>
      </div>
      
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {navigation.map((item) => (
            <li key={item.name}>
              {item.children ? (
                <div>
                  <div className="flex items-center px-3 py-2 text-sm font-medium text-gray-600">
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </div>
                  <ul className="ml-8 space-y-1">
                    {item.children.map((child) => (
                      <li key={child.name}>
                        <Link
                          href={child.href}
                          className={cn(
                            'block px-3 py-2 text-sm rounded-md',
                            pathname === child.href
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-gray-600 hover:bg-gray-50'
                          )}
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center px-3 py-2 text-sm font-medium rounded-md',
                    pathname === item.href
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t">
        <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-md">
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}
```

### 5.3 Dashboard Home Page

```tsx
// app/(dashboard)/page.tsx
import { MetricsCard } from '@/components/dashboard/metrics-card';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { QuickActions } from '@/components/dashboard/quick-actions';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="mt-1 text-sm text-gray-500">
          Monitor your content marketing automation system
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricsCard
          title="Posts Today"
          value="12"
          change="+20%"
          trend="up"
        />
        <MetricsCard
          title="Pending Approval"
          value="5"
          change="-2"
          trend="down"
        />
        <MetricsCard
          title="Total Views"
          value="48.2K"
          change="+15%"
          trend="up"
        />
        <MetricsCard
          title="Active Campaigns"
          value="8"
          change="0"
          trend="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivity />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
```

## 6. MCP Server Infrastructure

### 6.1 Base MCP Server Template

```typescript
// mcp-servers/base-server/index.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

class BaseMCPServer {
  private server: Server;
  private serverName: string;

  constructor(serverName: string) {
    this.serverName = serverName;
    this.server = new Server(
      {
        name: serverName,
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'ping',
            description: 'Test connectivity to the MCP server',
            inputSchema: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  description: 'Message to echo back',
                },
              },
              required: ['message'],
            },
          },
          {
            name: 'status',
            description: 'Get server status',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'ping':
          return {
            content: [
              {
                type: 'text',
                text: `Pong: ${args.message}`,
              },
            ],
          };

        case 'status':
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  server: this.serverName,
                  status: 'running',
                  timestamp: new Date().toISOString(),
                  uptime: process.uptime(),
                }),
              },
            ],
          };

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error(`${this.serverName} MCP server running on stdio`);
  }
}

// Start the server
const server = new BaseMCPServer('base-server');
server.start().catch(console.error);
```

### 6.2 MCP Server Package Configuration

```json
// mcp-servers/base-server/package.json
{
  "name": "@marketing-mcp/base-server",
  "version": "1.0.0",
  "description": "Base MCP server for marketing automation",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx index.ts"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^0.5.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

### 6.3 MCP Server Manager

```typescript
// lib/mcp/server-manager.ts
import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import { EventEmitter } from 'events';

export interface MCPServerConfig {
  name: string;
  path: string;
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

export class MCPServerManager extends EventEmitter {
  private servers: Map<string, ChildProcess> = new Map();
  private configs: Map<string, MCPServerConfig> = new Map();

  constructor() {
    super();
    this.loadServerConfigs();
  }

  private loadServerConfigs() {
    // Load from environment or config file
    const configs: MCPServerConfig[] = [
      {
        name: 'base-server',
        path: path.join(process.cwd(), 'mcp-servers/base-server'),
        command: 'node',
        args: ['dist/index.js'],
      },
      // Add more server configs here
    ];

    configs.forEach(config => {
      this.configs.set(config.name, config);
    });
  }

  async startServer(name: string): Promise<void> {
    const config = this.configs.get(name);
    if (!config) {
      throw new Error(`Server config not found: ${name}`);
    }

    if (this.servers.has(name)) {
      console.log(`Server already running: ${name}`);
      return;
    }

    const serverProcess = spawn(config.command, config.args || [], {
      cwd: config.path,
      env: { ...process.env, ...config.env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    serverProcess.on('error', (error) => {
      console.error(`Server ${name} error:`, error);
      this.emit('server-error', { name, error });
    });

    serverProcess.on('exit', (code) => {
      console.log(`Server ${name} exited with code ${code}`);
      this.servers.delete(name);
      this.emit('server-exit', { name, code });
    });

    this.servers.set(name, serverProcess);
    this.emit('server-started', { name });
  }

  async stopServer(name: string): Promise<void> {
    const server = this.servers.get(name);
    if (!server) {
      console.log(`Server not running: ${name}`);
      return;
    }

    server.kill('SIGTERM');
    this.servers.delete(name);
    this.emit('server-stopped', { name });
  }

  async restartServer(name: string): Promise<void> {
    await this.stopServer(name);
    await new Promise(resolve => setTimeout(resolve, 1000));
    await this.startServer(name);
  }

  getServerStatus(name: string): 'running' | 'stopped' {
    return this.servers.has(name) ? 'running' : 'stopped';
  }

  getAllServersStatus(): Record<string, 'running' | 'stopped'> {
    const status: Record<string, 'running' | 'stopped'> = {};
    
    this.configs.forEach((_, name) => {
      status[name] = this.getServerStatus(name);
    });
    
    return status;
  }
}

// Singleton instance
export const mcpServerManager = new MCPServerManager();
```

## 7. API Health Check

```typescript
// app/api/health/route.ts
import { NextResponse } from 'next/server';
import { checkDatabaseConnection } from '@/lib/db/client';
import redis from '@/lib/redis/client';
import { mcpServerManager } from '@/lib/mcp/server-manager';

export async function GET() {
  const healthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: false,
      redis: false,
      mcp_servers: {} as Record<string, boolean>,
    },
  };

  // Check database
  try {
    healthStatus.checks.database = await checkDatabaseConnection();
  } catch (error) {
    console.error('Database health check failed:', error);
  }

  // Check Redis
  try {
    await redis.ping();
    healthStatus.checks.redis = true;
  } catch (error) {
    console.error('Redis health check failed:', error);
  }

  // Check MCP servers
  const serverStatuses = mcpServerManager.getAllServersStatus();
  Object.entries(serverStatuses).forEach(([name, status]) => {
    healthStatus.checks.mcp_servers[name] = status === 'running';
  });

  // Determine overall health
  const allChecks = [
    healthStatus.checks.database,
    healthStatus.checks.redis,
    ...Object.values(healthStatus.checks.mcp_servers),
  ];

  if (allChecks.every(check => check === true)) {
    healthStatus.status = 'healthy';
  } else if (allChecks.some(check => check === true)) {
    healthStatus.status = 'degraded';
  } else {
    healthStatus.status = 'unhealthy';
  }

  return NextResponse.json(healthStatus, {
    status: healthStatus.status === 'healthy' ? 200 : 503,
  });
}
```

## 8. Environment Configuration

### 8.1 Environment Variables

```bash
# .env.example
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/marketing_mcp
DATABASE_POOL_SIZE=20

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
SESSION_DURATION=900 # 15 minutes in seconds

# Application
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# MCP Servers
MCP_SERVER_BASE_PATH=/mcp-servers
MCP_SERVER_LOG_LEVEL=info

# External APIs (to be added in Phase 2)
# OPENAI_API_KEY=
# ADMOB_API_KEY=
# NAVER_CLIENT_ID=
# NAVER_CLIENT_SECRET=
```

### 8.2 Docker Configuration

```dockerfile
# docker/Dockerfile.dev
FROM node:18-alpine

WORKDIR /app

# Install dependencies for node-gyp
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "run", "dev"]
```

```yaml
# docker/docker-compose.yml
version: '3.8'

services:
  app:
    build:
      context: ..
      dockerfile: docker/Dockerfile.dev
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://postgres:password@db:5432/marketing_mcp
      REDIS_HOST: redis
      REDIS_PORT: 6379
    volumes:
      - ..:/app
      - /app/node_modules
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: marketing_mcp
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ../migrations:/docker-entrypoint-initdb.d
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

## 9. Testing Requirements

### 9.1 Unit Test Examples

```typescript
// tests/unit/auth/jwt.test.ts
import { describe, it, expect } from '@jest/globals';
import { generateAccessToken, verifyAccessToken } from '@/lib/auth/jwt';

describe('JWT Authentication', () => {
  it('should generate and verify access token', () => {
    const payload = {
      userId: '123',
      email: 'test@example.com',
      role: 'editor',
    };

    const token = generateAccessToken(payload);
    const decoded = verifyAccessToken(token);

    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
  });

  it('should throw error for invalid token', () => {
    expect(() => {
      verifyAccessToken('invalid-token');
    }).toThrow();
  });
});
```

## 10. Setup Instructions

### 10.1 Initial Setup Steps

```bash
# 1. Clone and install dependencies
git clone <repository>
cd marketing-mcp-dashboard
npm install

# 2. Setup environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# 3. Start Docker services (PostgreSQL and Redis)
docker-compose -f docker/docker-compose.yml up -d db redis

# 4. Run database migrations
npm run db:migrate

# 5. Seed initial data (creates admin user)
npm run db:seed

# 6. Build MCP servers
cd mcp-servers/base-server
npm install
npm run build
cd ../..

# 7. Start development server
npm run dev

# 8. Access the application
# Open http://localhost:3000
# Login with: admin@example.com / admin123
```

### 10.2 NPM Scripts

```json
// package.json scripts section
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "jest",
    "test:watch": "jest --watch",
    "db:migrate": "node scripts/migrate.js",
    "db:seed": "node scripts/seed.js",
    "mcp:build": "npm run build --workspaces",
    "mcp:start": "node scripts/start-mcp-servers.js"
  }
}
```

## 11. Acceptance Criteria

### Phase 1 Completion Checklist

- [ ] **Project Setup**
  - [ ] Next.js 14 project initialized with TypeScript
  - [ ] All required dependencies installed
  - [ ] Project structure follows specification
  - [ ] ESLint and Prettier configured

- [ ] **Database**
  - [ ] PostgreSQL database running
  - [ ] All tables created with proper schema
  - [ ] Indexes and triggers functioning
  - [ ] Connection pooling configured
  - [ ] Redis cache operational

- [ ] **Authentication**
  - [ ] Login page functional
  - [ ] JWT token generation working
  - [ ] Token verification middleware active
  - [ ] Refresh token mechanism implemented
  - [ ] Logout functionality working

- [ ] **Dashboard UI**
  - [ ] Layout with sidebar navigation
  - [ ] All main pages accessible
  - [ ] Responsive design working
  - [ ] Basic metrics cards displaying
  - [ ] Navigation highlights active page

- [ ] **MCP Infrastructure**
  - [ ] Base MCP server template created
  - [ ] Server can start and respond to ping
  - [ ] Server manager can control servers
  - [ ] Status endpoint returns server states

- [ ] **API & Health Checks**
  - [ ] Health endpoint returns system status
  - [ ] Database connectivity verified
  - [ ] Redis connectivity verified
  - [ ] Error handling implemented

- [ ] **Development Environment**
  - [ ] Docker compose configuration working
  - [ ] Environment variables documented
  - [ ] Local development guide complete
  - [ ] Basic unit tests passing

## 12. Deliverables

### Required Files and Documentation

1. **Source Code**
   - Complete Next.js application
   - MCP server implementations
   - Database migration files
   - Test files

2. **Documentation**
   - README.md with setup instructions
   - API documentation for implemented endpoints
   - Architecture diagram
   - Environment variable documentation

3. **Configuration Files**
   - Docker configuration
   - Database schema
   - TypeScript configuration
   - ESLint/Prettier configuration

4. **Testing Evidence**
   - Unit test results
   - Manual testing checklist completed
   - Screenshots of working dashboard

## 13. Success Metrics

- Application starts without errors
- All pages load successfully
- Authentication flow works end-to-end
- Database operations execute correctly
- MCP server responds to commands
- Health check returns healthy status
- No TypeScript errors
- Test coverage > 60% for critical paths

## 14. Handoff to Phase 2

### What Phase 2 Team Will Receive:
- Fully functional dashboard foundation
- Working authentication system
- Database ready for content storage
- MCP server infrastructure ready for extension
- Clear documentation for adding new features
- Stable development environment

### Preparation for Phase 2:
- Document any technical debt or known issues
- Create tickets for Phase 2 features
- Ensure all credentials are securely stored
- Update documentation with learnings from Phase 1

---

**Timeline**: 10 business days from start
**Daily Standup**: Required to track progress
**Code Review**: Required before marking complete
**Demo**: Live demonstration on day 10

This completes the Phase 1 foundation requirements. The development team should now have everything needed to build the core infrastructure for the MCP Marketing Automation Platform.