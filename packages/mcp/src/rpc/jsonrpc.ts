// JSON-RPC 2.0 messages (https://www.jsonrpc.org/specification), the wire
// format MCP is built on. Batches are not accepted: MCP dropped them in
// protocol 2025-06-18.

export type JsonRpcId = string | number | null;

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  /** Absent on notifications, which get no reply. */
  id?: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcError { code: number; message: string; data?: unknown }
export type JsonRpcResponse =
  | { jsonrpc: '2.0'; id: JsonRpcId; result: unknown }
  | { jsonrpc: '2.0'; id: JsonRpcId; error: JsonRpcError };

export const ErrorCode = {
  ParseError: -32700,
  InvalidRequest: -32600,
  MethodNotFound: -32601,
  InvalidParams: -32602,
  InternalError: -32603,
  /** MCP: resources/read for a URI the server doesn't have. */
  ResourceNotFound: -32002,
} as const;

/** Thrown by method handlers; the dispatcher turns it into an error response. */
export class RpcError extends Error {
  constructor(readonly code: number, message: string, readonly data?: unknown) { super(message); }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isId = (v: unknown): v is JsonRpcId => v === null || typeof v === 'string' || typeof v === 'number';

/** A request or notification, or undefined when the value isn't one. */
export function parseRequest(value: unknown): JsonRpcRequest | undefined {
  if (!isRecord(value) || value.jsonrpc !== '2.0' || typeof value.method !== 'string') return undefined;
  if ('id' in value && !isId(value.id)) return undefined;
  if ('params' in value && value.params !== undefined && !isRecord(value.params)) return undefined;
  return {
    jsonrpc: '2.0',
    method: value.method,
    ...('id' in value ? { id: value.id as JsonRpcId } : {}),
    ...(isRecord(value.params) ? { params: value.params } : {}),
  };
}

/** The id to echo in an error for a message we couldn't parse, when it has a usable one. */
export const idOf = (value: unknown): JsonRpcId => (isRecord(value) && isId(value.id) ? value.id : null);

export const success = (id: JsonRpcId, result: unknown): JsonRpcResponse => ({ jsonrpc: '2.0', id, result });
export const failure = (id: JsonRpcId, code: number, message: string, data?: unknown): JsonRpcResponse =>
  ({ jsonrpc: '2.0', id, error: { code, message, ...(data === undefined ? {} : { data }) } });
