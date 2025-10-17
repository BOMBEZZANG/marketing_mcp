#!/usr/bin/env node
/**
 * Base MCP Server - Foundation Phase 1
 *
 * This is a basic MCP server implementation that provides:
 * - Ping/pong for connectivity testing
 * - Status reporting
 * - Server information
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
class BaseMCPServer {
    server;
    serverName;
    startTime;
    constructor(serverName) {
        this.serverName = serverName;
        this.startTime = new Date();
        this.server = new Server({
            name: serverName,
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.setupHandlers();
        this.setupErrorHandlers();
    }
    setupHandlers() {
        // Register available tools
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'ping',
                        description: 'Test connectivity to the MCP server. Returns a pong response with the provided message.',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                message: {
                                    type: 'string',
                                    description: 'Message to echo back in the response',
                                },
                            },
                            required: ['message'],
                        },
                    },
                    {
                        name: 'status',
                        description: 'Get current server status including uptime, memory usage, and health metrics.',
                        inputSchema: {
                            type: 'object',
                            properties: {},
                        },
                    },
                    {
                        name: 'info',
                        description: 'Get detailed server information including name, version, and capabilities.',
                        inputSchema: {
                            type: 'object',
                            properties: {},
                        },
                    },
                ],
            };
        });
        // Handle tool execution
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'ping':
                        return this.handlePing(args);
                    case 'status':
                        return this.handleStatus();
                    case 'info':
                        return this.handleInfo();
                    default:
                        throw new Error(`Unknown tool: ${name}`);
                }
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                error: true,
                                message: errorMessage,
                            }),
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    handlePing(args) {
        const message = args.message || 'ping';
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        response: `Pong: ${message}`,
                        timestamp: new Date().toISOString(),
                        server: this.serverName,
                    }),
                },
            ],
        };
    }
    handleStatus() {
        const uptime = Date.now() - this.startTime.getTime();
        const memoryUsage = process.memoryUsage();
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        server: this.serverName,
                        status: 'running',
                        uptime: Math.floor(uptime / 1000), // seconds
                        startTime: this.startTime.toISOString(),
                        timestamp: new Date().toISOString(),
                        memory: {
                            rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
                            heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
                            heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
                        },
                        process: {
                            pid: process.pid,
                            platform: process.platform,
                            nodeVersion: process.version,
                        },
                    }),
                },
            ],
        };
    }
    handleInfo() {
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        name: this.serverName,
                        version: '1.0.0',
                        description: 'Base MCP server for MCP Marketing Automation Platform',
                        phase: 'Phase 1 - Foundation',
                        capabilities: [
                            'ping',
                            'status',
                            'info',
                        ],
                        startTime: this.startTime.toISOString(),
                    }),
                },
            ],
        };
    }
    setupErrorHandlers() {
        this.server.onerror = (error) => {
            console.error('[MCP Error]', error);
        };
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
        process.on('SIGTERM', async () => {
            await this.server.close();
            process.exit(0);
        });
    }
    async start() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        // Log to stderr to avoid interfering with stdout communication
        console.error(`✅ ${this.serverName} MCP server started successfully`);
        console.error(`📝 Server Name: ${this.serverName}`);
        console.error(`🚀 Version: 1.0.0`);
        console.error(`⏰ Start Time: ${this.startTime.toISOString()}`);
    }
}
// Start the server
const serverName = process.env.MCP_SERVER_NAME || 'base-server';
const server = new BaseMCPServer(serverName);
server.start().catch((error) => {
    console.error('Failed to start MCP server:', error);
    process.exit(1);
});
