# MCP Marketing Automation Platform - Phase 1: Foundation

An AI-powered marketing automation system for Korean certification exam mobile apps, built with Next.js, TypeScript, and the Model Context Protocol (MCP).

## Project Overview

This is **Phase 1: Foundation** of the MCP Marketing Automation Platform. It establishes the core infrastructure including authentication, database setup, MCP server architecture, and basic dashboard UI.

### Key Features

- ✅ **JWT Authentication System** - Secure token-based authentication with refresh tokens
- ✅ **PostgreSQL Database** - Complete schema with migrations for users, sessions, blog posts, and MCP servers
- ✅ **Redis Cache** - High-performance caching layer
- ✅ **MCP Server Infrastructure** - Base server template with ping, status, and info tools
- ✅ **Next.js Dashboard** - Modern, responsive UI with Tailwind CSS
- ✅ **TypeScript** - Full type safety throughout the application
- ✅ **Docker Support** - Containerized development and production environments

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS 4
- **Backend**: Node.js, PostgreSQL, Redis
- **Authentication**: JWT with httpOnly cookies
- **ORM**: Drizzle ORM
- **MCP**: Model Context Protocol SDK
- **Deployment**: Docker, Docker Compose

## Quick Start

### Option 1: Using Docker (Recommended)

1. **Clone and set up environment**
   ```bash
   git clone <repository-url>
   cd marketing-mcp
   cp .env.example .env.local
   ```

2. **Start all services**
   ```bash
   docker-compose -f docker/docker-compose.yml up -d
   ```

3. **Access the application**
   - Dashboard: http://localhost:3000
   - pgAdmin: http://localhost:5050

4. **Default login**
   - Email: `admin@example.com`
   - Password: `admin123`

### Option 2: Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up database**
   ```bash
   createdb marketing_mcp
   psql -d marketing_mcp -f migrations/001_initial_schema.sql
   ```

3. **Start Redis**
   ```bash
   redis-server
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your credentials
   ```

5. **Build MCP server**
   ```bash
   cd mcp-servers/base-server
   npm install && npm run build
   cd ../..
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Verify session
- `POST /api/auth/refresh` - Refresh token

### System
- `GET /api/health` - Health check
- `GET /api/mcp/status` - MCP server status

## Project Structure

```
src/
├── app/              # Next.js app router
├── components/       # React components
├── lib/             # Core libraries
│   ├── auth/        # Authentication
│   ├── db/          # Database
│   ├── redis/       # Cache
│   ├── mcp/         # MCP servers
│   └── utils/       # Utilities
├── hooks/           # React hooks
├── stores/          # State stores
└── types/           # TypeScript types

mcp-servers/         # MCP implementations
migrations/          # Database migrations
docker/              # Docker configs
```

## Environment Variables

See `.env.example` for all configuration options.

Critical variables:
- `DATABASE_URL` - PostgreSQL connection
- `REDIS_HOST` / `REDIS_PORT` - Redis connection
- `JWT_SECRET` - JWT secret (min 32 chars)

## MCP Base Server

Located in `mcp-servers/base-server/`, provides:
- **ping** - Test connectivity
- **status** - Health metrics
- **info** - Server information

## Development Phases

### ✅ Phase 1: Foundation (Complete)
- Project setup
- Authentication system
- Database configuration
- MCP infrastructure
- Dashboard UI

### 🔜 Phase 2: Core Features
- Blog database MCP server
- Content workflow
- AdMob integration
- Analytics

### 🔜 Phase 3: Advanced Features
- Naver crawler
- Predictive marketing
- Campaign management

### 🔜 Phase 4: Optimization
- Performance optimization
- A/B testing
- Advanced analytics

## Security

- JWT tokens in httpOnly cookies
- Input validation with Zod
- Password hashing with bcrypt
- Parameterized queries
- Rate limiting

## Troubleshooting

**Database connection:**
```bash
pg_isready
psql -d marketing_mcp -c "SELECT 1"
```

**Redis connection:**
```bash
redis-cli ping
```

**Port in use:**
```bash
lsof -ti:3000 | xargs kill -9
```

## Documentation

See `Document/` directory for detailed specifications:
- Marketing_MCP_Development_Plan.md
- Phase1_plan.md

---

**Phase 1 Status**: ✅ Complete
**Next Steps**: Proceed to Phase 2 - Core Features
