// void-ds: the Void DS agent CLI (SPEC-AGENTIC §2). A2 shipped `check`, A3 `init`, A4 `mcp`;
// A7 adds `report`, `migrate` and `drift` (the learning loop, §8.2–8.3).
import { cac } from 'cac';
import pc from 'picocolors';
import { main as mcp } from '@void-ds/mcp';
import { check } from './check';
import { driftCommand } from './drift';
import { init } from './init';
import { migrate } from './migrate';
import { report } from './report';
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
  .command('init', 'Set up this app for coding agents: steering block, MCP server, skills (and the post-edit hook with --hooks)')
  .option('--agent <agent>', 'claude | codex | cursor (repeatable or comma-separated; default: detect, else claude + codex)')
  .option('--hooks', 'Also install the post-edit `void-ds check --hook` (Claude Code)')
  .option('--log', 'Turn on the agent log in the MCP config (.void-ds/agent-log.jsonl, git-ignored); see `void-ds report`')
  .option('--check', 'Report drift and exit 1 if anything is out of date; writes nothing')
  .option('--dry-run', 'Show what would change; writes nothing')
  .example('void-ds init')
  .example('void-ds init --agent cursor --check')
  .action(async (opts) => { process.exitCode = await init(opts); });

cli
  .command('mcp', 'Serve the Void DS MCP server (stdio; same as the void-ds-mcp bin)')
  .option('--repo [path]', 'Contributor mode: impact, gates and story states (a void-ds checkout; default cwd)')
  .option('--http [host:port]', 'Streamable HTTP on loopback instead of stdio (default 127.0.0.1:7431)')
  .option('--log [path]', 'Agent log: one JSON line per tool call, no code (default .void-ds/agent-log.jsonl); see `void-ds report`')
  .example('claude mcp add void-ds -- npx -y @void-ds/agent mcp')
  .action((flags) => mcp(flags));

cli
  .command('report [...logs]', 'Summarise the agent log: knowledge gaps, rules agents break, confusing APIs (default .void-ds/agent-log.jsonl)')
  .option('--format <format>', 'markdown | json', { default: 'markdown' })
  .option('--since <date>', 'Only events on or after this ISO date')
  .option('--min-sessions <n>', 'Sessions a rule needs before it is a steering candidate (default 3)')
  .example('void-ds report --since 2026-12-01')
  .action(async (logs: string[], opts) => { process.exitCode = await report(logs, opts); });

cli
  .command('migrate [...paths]', 'Upgrade across breaking Void DS releases: steps, plus a codemod for renamed components and props (dry run unless --apply)')
  .option('--from <version>', 'Installed version (default: read from node_modules)')
  .option('--to <version>', 'Target version (default: this CLI\'s)')
  .option('--apply', 'Write the codemod changes')
  .option('--format <format>', 'markdown | json', { default: 'markdown' })
  .example('void-ds migrate --apply')
  .action(async (paths: string[], opts) => { process.exitCode = await migrate(paths, opts); });

cli
  .command('drift [dir]', 'How far this app has drifted: versions, breaking releases to cross, agent setup, rule violations (exit 1 if any)')
  .option('--latest <version>', 'Compare against this version (default: the newest this CLI knows)')
  .option('--format <format>', 'markdown | json', { default: 'markdown' })
  .example('void-ds drift > drift.md')
  .action(async (dir: string | undefined, opts) => { process.exitCode = await driftCommand(dir, opts); });

cli.help((sections) => [...sections, { body: `Rules: ${pc.cyan('https://mega-blastoise.github.io/void-ds/get-started/rules/')}` }]);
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
