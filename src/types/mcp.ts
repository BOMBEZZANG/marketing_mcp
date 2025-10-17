// MCP Server types

export interface MCPServerConfig {
  name: string;
  path: string;
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

export interface MCPToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface MCPToolResponse {
  content: {
    type: 'text' | 'resource' | 'image';
    text?: string;
    data?: any;
  }[];
}

export interface MCPServerState {
  name: string;
  status: 'running' | 'stopped' | 'error';
  pid?: number;
  startedAt?: Date;
  error?: string;
}

export interface MCPCallToolRequest {
  name: string;
  arguments: Record<string, any>;
}
