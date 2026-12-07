// Entry points shared by the `void-ds-mcp` bin and `void-ds mcp` (@void-ds/agent).
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { serveHttp } from './http';
import { listenStdio } from './rpc/stdio';
import { AGENT_LOG_DEFAULT } from './agent-log';
import { createVoidMcpServer, type VoidMcpOptions } from './server';

export async function serveStdio(options: VoidMcpOptions = {}): Promise<void> {
  await listenStdio(createVoidMcpServer(options));
}

export interface MainFlags { repo?: string | boolean; http?: string | boolean; log?: string | boolean }

/** `--log [path]` turns on the agent log (default .void-ds/agent-log.jsonl in the cwd). `--repo [path]` enables contributor mode (default: cwd, which must be the void-ds monorepo). `--http [host:port]` serves loopback HTTP instead of stdio. */
export async function main(flags: MainFlags): Promise<void> {
  const options: VoidMcpOptions = {};
  if (flags.log) options.log = resolve(typeof flags.log === 'string' ? flags.log : AGENT_LOG_DEFAULT);
  if (flags.repo) {
    const repo = resolve(typeof flags.repo === 'string' ? flags.repo : process.cwd());
    if (!existsSync(join(repo, 'packages/react/src/components')) || !existsSync(join(repo, 'packages/knowledge'))) {
      throw new Error(`--repo: ${repo} is not a void-ds monorepo checkout (contributor mode only works there)`);
    }
    options.repo = repo;
  }
  if (flags.http) {
    const server = await serveHttp(flags.http === true ? true : flags.http, options);
    const a = server.address();
    console.error(`void-ds MCP on http://${typeof a === 'object' && a ? (a.family === 'IPv6' ? `[${a.address}]` : a.address) + ':' + a.port : a}/mcp${options.repo ? ' (contributor mode)' : ''}`);
    return;
  }
  await serveStdio(options);
}
