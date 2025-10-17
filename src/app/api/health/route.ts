// Health check API endpoint
import { NextResponse } from 'next/server';
import { checkDatabaseConnection, getDatabaseStats } from '@/lib/db/client';
import { checkRedisConnection } from '@/lib/redis/client';
import type { HealthCheckResponse } from '@/types/api';

export async function GET() {
  const healthStatus: HealthCheckResponse = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: false,
      redis: false,
      mcp_servers: {},
    },
  };

  // Check database connection
  try {
    healthStatus.checks.database = await checkDatabaseConnection();
  } catch (error) {
    console.error('Database health check failed:', error);
    healthStatus.checks.database = false;
  }

  // Check Redis connection
  try {
    healthStatus.checks.redis = await checkRedisConnection();
  } catch (error) {
    console.error('Redis health check failed:', error);
    healthStatus.checks.redis = false;
  }

  // TODO: Check MCP servers when manager is implemented
  // For now, we'll add placeholders
  healthStatus.checks.mcp_servers = {
    'base-server': false,
    'blog-database': false,
    'admob-analytics': false,
    'naver-realtime': false,
    'gpt-optimizer': false,
  };

  // Determine overall health status
  const criticalChecks = [
    healthStatus.checks.database,
    healthStatus.checks.redis,
  ];

  const allMCPChecks = Object.values(healthStatus.checks.mcp_servers);

  if (criticalChecks.every((check) => check === true)) {
    // Critical services are up
    if (allMCPChecks.some((check) => check === true)) {
      healthStatus.status = 'healthy';
    } else {
      healthStatus.status = 'degraded'; // MCP servers down but core services up
    }
  } else if (criticalChecks.some((check) => check === true)) {
    healthStatus.status = 'degraded'; // Some critical services down
  } else {
    healthStatus.status = 'unhealthy'; // All critical services down
  }

  const statusCode = healthStatus.status === 'healthy' ? 200 : 503;

  return NextResponse.json(healthStatus, { status: statusCode });
}
