// A small MCP server: the handful of methods a read-only tools, resources and
// prompts server needs, dispatched over JSON-RPC 2.0. Transports (stdio.ts,
// ../http.ts) only move messages; everything protocol-level is here.
//
// Spec: https://modelcontextprotocol.io/specification/2025-11-25
//   initialize, ping
//   tools/list, tools/call
//   resources/list, resources/templates/list, resources/read
//   prompts/list, prompts/get
// Every list is small and static, so nothing paginates and nothing notifies
// (listChanged: false). The server keeps no session state.
import * as z from 'zod';
import { ErrorCode, failure, idOf, parseRequest, RpcError, success, type JsonRpcResponse } from './jsonrpc';

/** Newest first. initialize echoes the client's version when it's listed, else offers the newest. */
export const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'] as const;

export type TextContent = { type: 'text'; text: string };
export type ImageContent = { type: 'image'; data: string; mimeType: string };
export interface ToolResult { content: (TextContent | ImageContent)[]; isError?: boolean; structuredContent?: Record<string, unknown> }
export interface ToolAnnotations { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean }
export interface ResourceItem { uri: string; name: string; title?: string; description?: string; mimeType?: string }
export interface ResourceContents { contents: { uri: string; mimeType?: string; text: string; _meta?: Record<string, unknown> }[] }
export interface PromptResult { description?: string; messages: { role: 'user' | 'assistant'; content: TextContent }[] }

type Obj = z.ZodObject;
type Args<S extends Obj | undefined> = S extends Obj ? z.output<S> : Record<string, never>;
type MaybePromise<T> = T | Promise<T>;

export interface ToolConfig<S extends Obj | undefined> {
  title?: string;
  description: string;
  inputSchema?: S;
  annotations?: ToolAnnotations;
  /** Advertised as the tool's `_meta`, e.g. MCP Apps' `{ ui: { resourceUri } }`. */
  _meta?: Record<string, unknown>;
}
export interface ResourceMeta { title?: string; description?: string; mimeType?: string }
export interface PromptConfig<S extends Obj | undefined> { title?: string; description?: string; argsSchema?: S }

/**
 * An RFC 6570 level-1/2 URI template: `{name}` matches one path segment,
 * `{+name}` the rest of the URI. `list` enumerates concrete resources for
 * resources/list.
 */
export class ResourceTemplate {
  readonly #re: RegExp;
  readonly #vars: { name: string; reserved: boolean }[] = [];
  constructor(readonly uriTemplate: string, readonly options: { list?: () => ResourceItem[] } = {}) {
    let src = '';
    let last = 0;
    for (const m of uriTemplate.matchAll(/\{(\+?)(\w+)\}/g)) {
      src += uriTemplate.slice(last, m.index).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      src += m[1] ? '(.+)' : '([^/?#]+)';
      this.#vars.push({ name: m[2]!, reserved: !!m[1] });
      last = m.index! + m[0].length;
    }
    this.#re = new RegExp(`^${src}${uriTemplate.slice(last).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  }
  /** The template's variables for a URI it matches. */
  match(uri: string): Record<string, string> | undefined {
    const m = this.#re.exec(uri);
    if (!m) return undefined;
    try {
      return Object.fromEntries(this.#vars.map((v, i) => [v.name, v.reserved ? m[i + 1]! : decodeURIComponent(m[i + 1]!)]));
    } catch { return undefined; }
  }
}

interface Tool { definition: Record<string, unknown>; schema: Obj | undefined; run: (args: any) => MaybePromise<ToolResult> }
interface Resource { name: string; uri: string | ResourceTemplate; meta: ResourceMeta; read: (uri: URL, vars: Record<string, string>) => MaybePromise<ResourceContents> }
interface Prompt { definition: Record<string, unknown>; schema: Obj | undefined; get: (args: any) => MaybePromise<PromptResult> }

/** JSON Schema for a zod object, as tools/list advertises it (the same schema validates calls). */
function jsonSchema(schema: Obj | undefined): Record<string, unknown> {
  if (!schema) return { type: 'object', properties: {} };
  const { $schema: _, ...rest } = z.toJSONSchema(schema, { io: 'input' }) as Record<string, unknown>;
  return rest;
}

/** One readable line per issue, so an agent can fix its call. */
const issues = (e: z.ZodError) => e.issues.map((i) => `${i.path.join('.') || '(arguments)'}: ${i.message}`).join('; ');

export interface ServerInfo { name: string; title?: string; version: string }

export class McpServer {
  readonly #tools = new Map<string, Tool>();
  readonly #resources = new Map<string, Resource>();
  readonly #prompts = new Map<string, Prompt>();

  /** Called after every successful-dispatch tool call (the agent log hooks in here). */
  onToolCall?: (name: string, args: Record<string, unknown>, result: ToolResult, ms: number) => void;

  constructor(readonly info: ServerInfo, readonly options: { instructions?: string } = {}) {}

  registerTool<S extends Obj | undefined = undefined>(name: string, config: ToolConfig<S>, run: (args: Args<S>) => MaybePromise<ToolResult>): this {
    if (this.#tools.has(name)) throw new Error(`MCP tool already registered: ${name}`);
    const { inputSchema, ...rest } = config;
    this.#tools.set(name, { definition: { name, ...rest, inputSchema: jsonSchema(inputSchema) }, schema: inputSchema, run });
    return this;
  }

  registerResource(name: string, uri: string | ResourceTemplate, meta: ResourceMeta, read: Resource['read']): this {
    if (this.#resources.has(name)) throw new Error(`MCP resource already registered: ${name}`);
    this.#resources.set(name, { name, uri, meta, read });
    return this;
  }

  registerPrompt<S extends Obj | undefined = undefined>(name: string, config: PromptConfig<S>, get: (args: Args<S>) => MaybePromise<PromptResult>): this {
    if (this.#prompts.has(name)) throw new Error(`MCP prompt already registered: ${name}`);
    const { argsSchema, ...rest } = config;
    const args = argsSchema
      ? Object.entries(argsSchema.shape as Record<string, z.ZodType>).map(([n, s]) => ({ name: n, ...(s.description ? { description: s.description } : {}), required: !s.safeParse(undefined).success }))
      : [];
    this.#prompts.set(name, { definition: { name, ...rest, arguments: args }, schema: argsSchema, get });
    return this;
  }

  /**
   * Handle one parsed JSON message. Resolves to the response, or undefined
   * for notifications and for responses the client sends us (we never send
   * requests, so there is nothing to match them to).
   */
  async dispatch(message: unknown): Promise<JsonRpcResponse | undefined> {
    if (Array.isArray(message)) return failure(null, ErrorCode.InvalidRequest, 'Batches are not supported (MCP 2025-06-18 removed them)');
    const req = parseRequest(message);
    if (!req) {
      const m = message as Record<string, unknown> | null;
      if (m && typeof m === 'object' && m.jsonrpc === '2.0' && 'id' in m && ('result' in m || 'error' in m)) return undefined;
      return failure(idOf(message), ErrorCode.InvalidRequest, 'Invalid JSON-RPC request');
    }
    if (req.id === undefined) return undefined; // notifications/initialized, notifications/cancelled, …
    try {
      return success(req.id, await this.#handle(req.method, req.params ?? {}));
    } catch (e) {
      if (e instanceof RpcError) return failure(req.id, e.code, e.message, e.data);
      return failure(req.id, ErrorCode.InternalError, e instanceof Error ? e.message : String(e));
    }
  }

  async #handle(method: string, params: Record<string, unknown>): Promise<unknown> {
    switch (method) {
      case 'initialize': return this.#initialize(params);
      case 'ping': return {};
      case 'tools/list': return { tools: [...this.#tools.values()].map((t) => t.definition) };
      case 'tools/call': return this.#callTool(params);
      case 'resources/list': return { resources: this.#listResources() };
      case 'resources/templates/list': return {
        resourceTemplates: [...this.#resources.values()].filter((r) => r.uri instanceof ResourceTemplate)
          .map((r) => ({ uriTemplate: (r.uri as ResourceTemplate).uriTemplate, name: r.name, ...r.meta })),
      };
      case 'resources/read': return this.#readResource(params);
      case 'prompts/list': return { prompts: [...this.#prompts.values()].map((p) => p.definition) };
      case 'prompts/get': return this.#getPrompt(params);
      default: throw new RpcError(ErrorCode.MethodNotFound, `Method not found: ${method}`);
    }
  }

  #initialize(params: Record<string, unknown>) {
    const asked = params.protocolVersion;
    const protocolVersion = typeof asked === 'string' && (PROTOCOL_VERSIONS as readonly string[]).includes(asked) ? asked : PROTOCOL_VERSIONS[0];
    return {
      protocolVersion,
      capabilities: {
        ...(this.#tools.size ? { tools: { listChanged: false } } : {}),
        ...(this.#resources.size ? { resources: { subscribe: false, listChanged: false } } : {}),
        ...(this.#prompts.size ? { prompts: { listChanged: false } } : {}),
      },
      serverInfo: this.info,
      ...(this.options.instructions ? { instructions: this.options.instructions } : {}),
    };
  }

  // Unknown tools are protocol errors; bad arguments and failures inside a
  // tool are results with isError, so the model sees them and can retry.
  async #callTool(params: Record<string, unknown>): Promise<ToolResult> {
    const name = params.name;
    const tool = typeof name === 'string' ? this.#tools.get(name) : undefined;
    if (!tool) throw new RpcError(ErrorCode.InvalidParams, `Unknown tool: ${String(name)}. Tools: ${[...this.#tools.keys()].join(', ')}`);
    let args: unknown = params.arguments ?? {};
    if (tool.schema) {
      const parsed = tool.schema.safeParse(args);
      if (!parsed.success) return { content: [{ type: 'text', text: `Invalid arguments for ${name}: ${issues(parsed.error)}` }], isError: true };
      args = parsed.data;
    }
    const started = performance.now();
    let result: ToolResult;
    try {
      result = await tool.run(args);
    } catch (e) {
      result = { content: [{ type: 'text', text: e instanceof Error ? e.message : String(e) }], isError: true };
    }
    try { this.onToolCall?.(name as string, args as Record<string, unknown>, result, performance.now() - started); } catch { /* observers never fail a call */ }
    return result;
  }

  #listResources(): ResourceItem[] {
    const out: ResourceItem[] = [];
    for (const r of this.#resources.values()) {
      if (typeof r.uri === 'string') out.push({ uri: r.uri, name: r.name, ...r.meta });
      else out.push(...(r.uri.options.list?.() ?? []));
    }
    return out;
  }

  async #readResource(params: Record<string, unknown>): Promise<ResourceContents> {
    const uri = params.uri;
    if (typeof uri !== 'string') throw new RpcError(ErrorCode.InvalidParams, 'resources/read requires a uri');
    for (const r of this.#resources.values()) {
      const vars = typeof r.uri === 'string' ? (r.uri === uri ? {} : undefined) : r.uri.match(uri);
      if (vars) return r.read(new URL(uri), vars);
    }
    throw new RpcError(ErrorCode.ResourceNotFound, `Resource not found: ${uri}`, { uri });
  }

  async #getPrompt(params: Record<string, unknown>): Promise<PromptResult> {
    const prompt = typeof params.name === 'string' ? this.#prompts.get(params.name) : undefined;
    if (!prompt) throw new RpcError(ErrorCode.InvalidParams, `Unknown prompt: ${String(params.name)}`);
    let args: unknown = params.arguments ?? {};
    if (prompt.schema) {
      const parsed = prompt.schema.safeParse(args);
      if (!parsed.success) throw new RpcError(ErrorCode.InvalidParams, `Invalid arguments for prompt ${params.name}: ${issues(parsed.error)}`);
      args = parsed.data;
    }
    return prompt.get(args);
  }
}
