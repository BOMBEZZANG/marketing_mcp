// MCP Server Manager - Controls and monitors MCP servers
import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import { EventEmitter } from 'events';
import { db } from '../db/client';
import { mcp_servers } from '../db/schema';
import { eq } from 'drizzle-orm';
import type { MCPServerConfig, MCPServerState } from '@/types/mcp';

export class MCPServerManager extends EventEmitter {
  private servers: Map<string, ChildProcess> = new Map();
  private configs: Map<string, MCPServerConfig> = new Map();
  private serverStates: Map<string, MCPServerState> = new Map();

  constructor() {
    super();
    this.loadServerConfigs();
  }

  /**
   * Load server configurations from environment or default settings
   */
  private loadServerConfigs() {
    const baseServerPath = path.join(process.cwd(), 'mcp-servers/base-server');

    const configs: MCPServerConfig[] = [
      {
        name: 'base-server',
        path: baseServerPath,
        command: 'node',
        args: ['dist/index.js'],
        env: {
          MCP_SERVER_NAME: 'base-server',
        },
      },
      // Additional servers will be added in Phase 2+
    ];

    configs.forEach((config) => {
      this.configs.set(config.name, config);
      this.serverStates.set(config.name, {
        name: config.name,
        status: 'stopped',
      });
    });
  }

  /**
   * Start an MCP server
   */
  async startServer(name: string): Promise<void> {
    const config = this.configs.get(name);
    if (!config) {
      throw new Error(`Server config not found: ${name}`);
    }

    if (this.servers.has(name)) {
      console.log(`Server already running: ${name}`);
      return;
    }

    console.log(`Starting MCP server: ${name}`);

    try {
      const serverProcess = spawn(config.command, config.args || [], {
        cwd: config.path,
        env: { ...process.env, ...config.env },
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      // Handle stdout
      serverProcess.stdout?.on('data', (data) => {
        console.log(`[${name}] ${data.toString().trim()}`);
      });

      // Handle stderr
      serverProcess.stderr?.on('data', (data) => {
        console.log(`[${name}] ${data.toString().trim()}`);
      });

      // Handle errors
      serverProcess.on('error', (error) => {
        console.error(`Server ${name} error:`, error);
        this.updateServerState(name, 'error', error.message);
        this.emit('server-error', { name, error });
      });

      // Handle exit
      serverProcess.on('exit', (code) => {
        console.log(`Server ${name} exited with code ${code}`);
        this.servers.delete(name);
        this.updateServerState(name, 'stopped');
        this.emit('server-exit', { name, code });
      });

      this.servers.set(name, serverProcess);
      this.updateServerState(name, 'running');

      // Update database
      await this.updateServerInDatabase(name, 'active');

      this.emit('server-started', { name });
      console.log(`✅ Server ${name} started successfully`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Failed to start server ${name}:`, error);
      this.updateServerState(name, 'error', errorMessage);
      throw error;
    }
  }

  /**
   * Stop an MCP server
   */
  async stopServer(name: string): Promise<void> {
    const server = this.servers.get(name);
    if (!server) {
      console.log(`Server not running: ${name}`);
      return;
    }

    console.log(`Stopping server: ${name}`);

    server.kill('SIGTERM');

    // Wait for graceful shutdown
    await new Promise<void>((resolve) => {
      const timeout = setTimeout(() => {
        server.kill('SIGKILL'); // Force kill if not stopped
        resolve();
      }, 5000);

      server.on('exit', () => {
        clearTimeout(timeout);
        resolve();
      });
    });

    this.servers.delete(name);
    this.updateServerState(name, 'stopped');

    // Update database
    await this.updateServerInDatabase(name, 'inactive');

    this.emit('server-stopped', { name });
    console.log(`✅ Server ${name} stopped`);
  }

  /**
   * Restart an MCP server
   */
  async restartServer(name: string): Promise<void> {
    console.log(`Restarting server: ${name}`);
    await this.stopServer(name);
    await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second
    await this.startServer(name);
  }

  /**
   * Start all configured servers
   */
  async startAllServers(): Promise<void> {
    console.log('Starting all MCP servers...');
    const serverNames = Array.from(this.configs.keys());

    for (const name of serverNames) {
      try {
        await this.startServer(name);
      } catch (error) {
        console.error(`Failed to start ${name}:`, error);
      }
    }
  }

  /**
   * Stop all running servers
   */
  async stopAllServers(): Promise<void> {
    console.log('Stopping all MCP servers...');
    const serverNames = Array.from(this.servers.keys());

    await Promise.all(
      serverNames.map((name) => this.stopServer(name))
    );
  }

  /**
   * Get server status
   */
  getServerStatus(name: string): 'running' | 'stopped' | 'error' {
    const state = this.serverStates.get(name);
    return state?.status || 'stopped';
  }

  /**
   * Get server state
   */
  getServerState(name: string): MCPServerState | null {
    return this.serverStates.get(name) || null;
  }

  /**
   * Get all server statuses
   */
  getAllServersStatus(): Record<string, 'running' | 'stopped' | 'error'> {
    const status: Record<string, 'running' | 'stopped' | 'error'> = {};

    this.configs.forEach((_, name) => {
      status[name] = this.getServerStatus(name);
    });

    return status;
  }

  /**
   * Get all server states
   */
  getAllServerStates(): MCPServerState[] {
    return Array.from(this.serverStates.values());
  }

  /**
   * Update server state in memory
   */
  private updateServerState(
    name: string,
    status: 'running' | 'stopped' | 'error',
    error?: string
  ) {
    const state = this.serverStates.get(name) || { name, status: 'stopped' };

    state.status = status;
    state.error = error;

    if (status === 'running') {
      state.startedAt = new Date();
      const process = this.servers.get(name);
      state.pid = process?.pid;
    } else {
      state.pid = undefined;
    }

    this.serverStates.set(name, state);
  }

  /**
   * Update server status in database
   */
  private async updateServerInDatabase(
    name: string,
    status: 'active' | 'inactive' | 'error'
  ): Promise<void> {
    try {
      await db
        .update(mcp_servers)
        .set({
          status,
          last_heartbeat: new Date(),
        })
        .where(eq(mcp_servers.server_name, name));
    } catch (error) {
      console.error(`Failed to update server ${name} in database:`, error);
    }
  }

  /**
   * Health check for a server
   */
  async healthCheck(name: string): Promise<boolean> {
    const server = this.servers.get(name);
    if (!server || server.killed) {
      return false;
    }

    // TODO: Implement actual health check by calling server's ping method
    // For now, just check if process is alive
    return true;
  }

  /**
   * Get server process info
   */
  getServerProcess(name: string): ChildProcess | undefined {
    return this.servers.get(name);
  }
}

// Singleton instance
export const mcpServerManager = new MCPServerManager();

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\nShutting down MCP servers...');
  await mcpServerManager.stopAllServers();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nShutting down MCP servers...');
  await mcpServerManager.stopAllServers();
  process.exit(0);
});
