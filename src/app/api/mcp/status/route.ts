// MCP server status API endpoint
import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { mcp_servers } from '@/lib/db/schema';

export async function GET() {
  try {
    // Get all MCP servers from database
    const servers = await db.select().from(mcp_servers);

    // Format response
    const serverStatus = servers.map((server) => ({
      name: server.server_name,
      type: server.server_type,
      status: server.status,
      lastHeartbeat: server.last_heartbeat,
      configuration: server.configuration,
    }));

    return NextResponse.json({
      servers: serverStatus,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching MCP server status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch server status' },
      { status: 500 }
    );
  }
}
