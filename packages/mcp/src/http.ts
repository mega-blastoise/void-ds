// MCP Streamable HTTP on loopback only (SPEC-AGENTIC §6: for tools that can't
// spawn a process). There is no hosted endpoint: binding a non-loopback
// address is refused, and Host/Origin headers are checked against DNS
// rebinding.
//
// Stateless and JSON-only: POST /mcp takes one JSON-RPC message and answers
// with application/json (202 for notifications). The server never pushes, so
// there is no SSE stream (GET → 405) and no session to end (DELETE → 405).
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { ErrorCode, failure } from './rpc/jsonrpc';
import { PROTOCOL_VERSIONS, type McpServer } from './rpc/mcp';
import { createVoidMcpServer, type VoidMcpOptions } from './server';

const LOOPBACK = new Set(['127.0.0.1', '::1', 'localhost']);
const MAX_BODY_BYTES = 4 * 1024 * 1024;

export function parseListen(spec: string | true): { host: string; port: number } {
  const s = spec === true ? '' : spec;
  const m = /^(?:\[?([^\]]*?)\]?:)?(\d+)?$/.exec(s);
  const host = m?.[1] || '127.0.0.1', port = Number(m?.[2] ?? 7431);
  if (!m || !LOOPBACK.has(host)) throw new Error(`--http only binds loopback (127.0.0.1, ::1, localhost), got "${s}"`);
  if (!(Number.isInteger(port) && port >= 0 && port < 65536)) throw new Error(`invalid port in "${s}"`);
  return { host, port };
}

/** Hostname of a Host header or Origin URL, without port or IPv6 brackets. */
function hostname(value: string): string | undefined {
  try { return new URL(value.includes('://') ? value : `http://${value}`).hostname.replace(/^\[|\]$/g, ''); } catch { return undefined; }
}

function send(res: ServerResponse, status: number, body?: unknown, headers: Record<string, string> = {}): void {
  res.writeHead(status, body === undefined ? headers : { 'content-type': 'application/json', ...headers });
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<string | undefined> {
  if (Number(req.headers['content-length'] ?? 0) > MAX_BODY_BYTES) return undefined;
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) return undefined;
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/** Answer one HTTP request for `mcp`. Exported for embedding in another node:http server. */
export async function handleHttp(mcp: McpServer, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const host = hostname(req.headers.host ?? '');
  if (!host || !LOOPBACK.has(host)) return send(res, 403, failure(null, ErrorCode.InvalidRequest, `Forbidden Host: ${req.headers.host ?? '(none)'}`));
  const origin = req.headers.origin;
  if (origin !== undefined && !LOOPBACK.has(hostname(origin) ?? '')) return send(res, 403, failure(null, ErrorCode.InvalidRequest, `Forbidden Origin: ${origin}`));
  if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/mcp') return send(res, 404, failure(null, ErrorCode.InvalidRequest, 'Not found: the endpoint is /mcp'));
  if (req.method !== 'POST') return send(res, 405, undefined, { allow: 'POST' });

  const version = req.headers['mcp-protocol-version'];
  if (typeof version === 'string' && !(PROTOCOL_VERSIONS as readonly string[]).includes(version)) {
    return send(res, 400, failure(null, ErrorCode.InvalidRequest, `Unsupported MCP-Protocol-Version ${version}; supported: ${PROTOCOL_VERSIONS.join(', ')}`));
  }
  const body = await readBody(req);
  if (body === undefined) return send(res, 413, failure(null, ErrorCode.InvalidRequest, 'Request exceeds 4 MiB'));
  let message: unknown;
  try { message = JSON.parse(body); } catch { return send(res, 400, failure(null, ErrorCode.ParseError, 'Parse error')); }
  const reply = await mcp.dispatch(message);
  if (!reply) return send(res, 202);
  send(res, 'error' in reply && reply.id === null ? 400 : 200, reply);
}

export async function serveHttp(spec: string | true, options: VoidMcpOptions = {}): Promise<Server> {
  const { host, port } = parseListen(spec);
  const mcp = createVoidMcpServer(options);
  const server = createServer((req, res) => {
    handleHttp(mcp, req, res).catch((e) => {
      if (!res.headersSent) send(res, 500, failure(null, ErrorCode.InternalError, e instanceof Error ? e.message : String(e)));
      else res.end();
    });
  });
  await new Promise<void>((ok, bad) => { server.once('error', bad); server.listen(port, host, ok); });
  return server;
}
