// void-ds-mcp: the Void DS MCP server. stdio by default; `--http` for loopback.
import { cac } from 'cac';
import pc from 'picocolors';
import { main } from './main';
import pkg from '../package.json' with { type: 'json' };

const cli = cac('void-ds-mcp');
cli
  .command('', 'Serve the Void DS MCP server over stdio')
  .option('--repo [path]', 'Contributor mode: add void_impact, void_gate, void_story_states (path of a void-ds checkout; default cwd)')
  .option('--log [path]', 'Agent log: append one JSON line per tool call (no code) to this file (default .void-ds/agent-log.jsonl); summarise with `void-ds report`')
  .option('--http [host:port]', 'Serve streamable HTTP on loopback instead of stdio (default 127.0.0.1:7431)')
  .action((flags) => main(flags));
cli.help();
cli.version(pkg.version);
try { cli.parse(process.argv, { run: false }); await cli.runMatchedCommand(); }
catch (e) { console.error(pc.red(e instanceof Error ? e.message : String(e))); process.exit(1); }
