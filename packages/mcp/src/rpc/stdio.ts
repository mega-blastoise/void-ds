// MCP stdio transport: newline-delimited JSON-RPC, one message per line in and
// out. stdout carries protocol messages only; logs go to stderr.
import { createInterface } from 'node:readline';
import type { Readable, Writable } from 'node:stream';
import { ErrorCode, failure } from './jsonrpc';
import type { McpServer } from './mcp';

const MAX_LINE_BYTES = 4 * 1024 * 1024;

/**
 * Serve `server` until `input` ends. Requests run concurrently (a slow
 * void_gate doesn't hold up a ping); each reply carries its request id.
 */
export async function listenStdio(server: McpServer, input: Readable = process.stdin, output: Writable = process.stdout): Promise<void> {
  const write = (msg: unknown) => { output.write(`${JSON.stringify(msg)}\n`); };
  const inflight = new Set<Promise<void>>();
  for await (const line of createInterface({ input, crlfDelay: Infinity, terminal: false })) {
    if (!line.trim()) continue;
    if (Buffer.byteLength(line) > MAX_LINE_BYTES) { write(failure(null, ErrorCode.InvalidRequest, 'Message exceeds 4 MiB')); continue; }
    let message: unknown;
    try { message = JSON.parse(line); } catch { write(failure(null, ErrorCode.ParseError, 'Parse error')); continue; }
    const p = server.dispatch(message).then((r) => { if (r) write(r); }, (e) => { write(failure(null, ErrorCode.InternalError, String(e))); });
    inflight.add(p);
    void p.finally(() => inflight.delete(p));
  }
  await Promise.all(inflight);
}
