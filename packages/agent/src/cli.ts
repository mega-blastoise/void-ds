// void-ds: the Void DS agent CLI (SPEC-AGENTIC §2). A2 ships `check`, A4 `mcp`; A3 adds
// `init`, A5 `preview`, and `migrate` follows the first breaking release.
import { cac } from 'cac';
import pc from 'picocolors';
import { main as mcp } from '@void-ds/mcp';
import { check } from './check';
import pkg from '../package.json' with { type: 'json' };

const cli = cac('void-ds');

cli
  .command('check [...paths]', 'Lint app code against the Void DS rules (default: ./src if present, else .)')
  .option('--changed', 'Only lines changed vs git HEAD (plus untracked files)')
  .option('--format <format>', 'Output format: pretty | json | sarif', { default: 'pretty' })
  .option('--fix', 'Apply safe autofixes in place')
  .option('--max <n>', 'Cap pretty output at n findings')
  .option('--hook', 'Agent post-edit hook: read the payload on stdin, report new findings on stderr, exit 2')
  .option('--assume-void', 'Treat names matching @void-ds/react exports as Void without imports')
  .option('--source <module>', 'Another module that re-exports @void-ds/react (repeatable)')
  .example('void-ds check --changed')
  .example('void-ds check src --format sarif > void.sarif')
  .action(async (paths: string[], opts) => { process.exitCode = await check(paths, opts); });

cli
  .command('mcp', 'Serve the Void DS MCP server (stdio; same as the void-ds-mcp bin)')
  .option('--repo [path]', 'Contributor mode: impact, gates and story states (a void-ds checkout; default cwd)')
  .option('--http [host:port]', 'Streamable HTTP on loopback instead of stdio (default 127.0.0.1:7431)')
  .example('claude mcp add void-ds -- npx -y @void-ds/agent mcp')
  .action((flags) => mcp(flags));

cli.help((sections) => [...sections, { body: `Rules: ${pc.cyan('https://void-ds.dev/get-started/rules/')}` }]);
cli.version(pkg.version);

try {
  cli.parse(process.argv, { run: false });
  if (!cli.matchedCommand) {
    if (cli.args.length) { console.error(pc.red(`Unknown command: ${cli.args[0]}`)); process.exitCode = 1; }
    if (!cli.options.help && !cli.options.version) cli.outputHelp();
  } else await cli.runMatchedCommand();
} catch (e) {
  console.error(pc.red(e instanceof Error ? e.message : String(e)));
  process.exitCode = 1;
}
