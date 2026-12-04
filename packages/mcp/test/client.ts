// A minimal MCP client for tests: JSON-RPC requests over any `send` function
// (in-process dispatch, HTTP POST, …). It throws on JSON-RPC errors the way a
// real client surfaces them.
import { PROTOCOL_VERSIONS } from '../src/rpc/mcp';

export type Res = { content: { type: string; text?: string }[]; isError?: boolean };
type Send = (message: unknown) => Promise<unknown>;
type Reply = { result?: any; error?: { code: number; message: string } };

export class Client {
  #id = 0;
  constructor(readonly send: Send) {}

  async request(method: string, params?: Record<string, unknown>): Promise<any> {
    const r = (await this.send({ jsonrpc: '2.0', id: ++this.#id, method, ...(params ? { params } : {}) })) as Reply;
    if (r.error) throw Object.assign(new Error(r.error.message), { code: r.error.code });
    return r.result;
  }

  async initialize(): Promise<{ protocolVersion: string; serverInfo: { name: string; version: string }; capabilities: Record<string, unknown> }> {
    const r = await this.request('initialize', { protocolVersion: PROTOCOL_VERSIONS[0], capabilities: {}, clientInfo: { name: 'void-ds-test', version: '0' } });
    await this.send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    return r;
  }

  listTools(): Promise<{ tools: { name: string; inputSchema: Record<string, unknown>; annotations?: { readOnlyHint?: boolean } }[] }> { return this.request('tools/list'); }
  callTool(params: { name: string; arguments?: Record<string, unknown> }): Promise<Res> { return this.request('tools/call', params); }
  listResources(): Promise<{ resources: { uri: string; name: string }[] }> { return this.request('resources/list'); }
  readResource(params: { uri: string }): Promise<{ contents: { uri: string; text: string }[] }> { return this.request('resources/read', params); }
  listPrompts(): Promise<{ prompts: { name: string }[] }> { return this.request('prompts/list'); }
  getPrompt(params: { name: string; arguments?: Record<string, string> }): Promise<{ messages: { role: string; content: { type: string; text: string } }[] }> { return this.request('prompts/get', params); }
}
