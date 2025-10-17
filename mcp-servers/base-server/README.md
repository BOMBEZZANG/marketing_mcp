# Base MCP Server

This is the foundation MCP server for the Marketing Automation Platform (Phase 1).

## Features

- **Ping Tool**: Test connectivity and response time
- **Status Tool**: Get current server health and metrics
- **Info Tool**: Get server information and capabilities

## Setup

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run the server
npm start

# Or run in development mode
npm run dev
```

## Tools

### ping
Test server connectivity.

**Input:**
```json
{
  "message": "hello"
}
```

**Output:**
```json
{
  "response": "Pong: hello",
  "timestamp": "2025-10-17T...",
  "server": "base-server"
}
```

### status
Get server status and metrics.

**Output:**
```json
{
  "server": "base-server",
  "status": "running",
  "uptime": 3600,
  "memory": {
    "rss": 45,
    "heapUsed": 23,
    "heapTotal": 35
  }
}
```

### info
Get server information.

**Output:**
```json
{
  "name": "base-server",
  "version": "1.0.0",
  "capabilities": ["ping", "status", "info"]
}
```

## Architecture

This server follows the Model Context Protocol (MCP) specification and communicates over stdio. It's designed to be:

- **Stateless**: Each request is independent
- **Lightweight**: Minimal dependencies
- **Extensible**: Easy to add new tools
- **Observable**: Built-in status and health reporting

## Future Phases

This base server will be extended in future phases to include:
- Phase 2: Blog database operations
- Phase 3: AdMob analytics integration
- Phase 4: Content generation and optimization
