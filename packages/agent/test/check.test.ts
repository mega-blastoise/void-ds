// `void-ds check` end to end: exit codes, JSON/SARIF, --changed and the post-edit hook.
import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';

setDefaultTimeout(30_000); // each test spawns the CLI (and git)
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(import.meta.dir, '../src/cli.ts');
const run = (cwd: string, args: string[], stdin?: string) => {
  const p = Bun.spawnSync(['bun', CLI, ...args], { cwd, stdin: stdin ? Buffer.from(stdin) : 'ignore', env: { ...process.env, NO_COLOR: '1' } });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
};
const git = (cwd: string, ...args: string[]) => Bun.spawnSync(['git', ...args], { cwd, env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid' } });

const OLD = `import { Button, ToastProvider } from '@void-ds/react';
export function Page() {
  return <ToastProvider><Button variant="primary">Save draft</Button></ToastProvider>;
}
`;

let repo: string;
beforeAll(async () => {
  repo = await mkdtemp(join(tmpdir(), 'void-agent-'));
  await Bun.write(join(repo, 'src/page.tsx'), OLD);
  git(repo, 'init', '-q'); git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'init');
});

describe('void-ds check', () => {
  test('errors exit 1; --format json lists rule IDs', () => {
    const r = run(repo, ['check', '--format', 'json']);
    expect(r.code).toBe(1);
    const json = JSON.parse(r.out);
    expect(json).toMatchObject({ version: 1, errors: 1, files: 1 });
    expect(json.diagnostics[0]).toMatchObject({ rule: 'MANIFEST_PROPS', file: 'src/page.tsx', line: 3 });
  });

  test('--format sarif is valid SARIF 2.1.0', () => {
    const sarif = JSON.parse(run(repo, ['check', '--format', 'sarif']).out);
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].results[0].ruleId).toBe('MANIFEST_PROPS');
  });

  test('--changed reports only lines changed since HEAD', async () => {
    expect(run(repo, ['check', '--changed']).out).toContain('0 file(s) clean');
    await writeFile(join(repo, 'src/page.tsx'), OLD + 'export const Note = () => <p style={{ color: "#fff" }}>x</p>;\n');
    const r = run(repo, ['check', '--changed', '--format', 'json']);
    const rules = JSON.parse(r.out).diagnostics.map((d: { rule: string }) => d.rule);
    expect(rules).toContain('NO_RAW_COLOR'); // on the added line
    expect(rules).not.toContain('MANIFEST_PROPS'); // committed on an untouched line
  });

  test('--hook (Claude Code PostToolUse payload): new findings on stderr, exit 2', async () => {
    await writeFile(join(repo, 'src/page.tsx'), OLD + 'export const Extra = () => <div style={{ gap: 12 }} />;\n');
    const payload = JSON.stringify({ cwd: repo, hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: join(repo, 'src/page.tsx') } });
    const r = run(repo, ['check', '--hook'], payload);
    expect(r.code).toBe(2);
    expect(r.err).toContain('NO_RAW_SPACING');
    expect(r.err).not.toContain('MANIFEST_PROPS'); // committed before this edit: not new
  });

  test('--hook (Codex apply_patch payload) finds the file in the patch', async () => {
    const payload = JSON.stringify({ cwd: repo, tool_input: { input: '*** Begin Patch\n*** Update File: src/page.tsx\n@@\n*** End Patch' } });
    expect(run(repo, ['check', '--hook'], payload).code).toBe(2);
  });

  test('--hook is silent for files it does not lint and for clean edits', async () => {
    expect(run(repo, ['check', '--hook'], JSON.stringify({ cwd: repo, tool_input: { file_path: join(repo, 'README.md') } })).code).toBe(0);
    await writeFile(join(repo, 'src/page.tsx'), OLD);
    const r = run(repo, ['check', '--hook'], JSON.stringify({ cwd: repo, tool_input: { file_path: join(repo, 'src/page.tsx') } }));
    expect(r).toMatchObject({ code: 0, err: '' });
  });

  test('--fix rewrites on-scale spacing', async () => {
    await writeFile(join(repo, 'src/fix.tsx'), "export const F = () => <div style={{ padding: '8px 16px' }} />;\n");
    run(repo, ['check', '--fix', 'src/fix.tsx']);
    expect(await Bun.file(join(repo, 'src/fix.tsx')).text()).toContain("padding: 'var(--void-sys-space-2) var(--void-sys-space-4)'");
  });

  test('bad arguments exit 1; unknown commands print help', () => {
    expect(run(repo, ['check', '--format', 'xml'])).toMatchObject({ code: 1, err: expect.stringContaining('--format must be one of') });
    expect(run(repo, ['check', '--max', '0']).code).toBe(1);
    const r = run(repo, ['nope']);
    expect(r.code).toBe(1);
    expect(r.out).toContain('check [...paths]');
  });

  test('--source is repeatable', async () => {
    await writeFile(join(repo, 'src/kit.tsx'), "import { Button } from './ui';\nexport const K = () => <Button variant=\"primary\">Go</Button>;\n");
    const rules = (args: string[]) => JSON.parse(run(repo, ['check', 'src/kit.tsx', '--format', 'json', ...args]).out).diagnostics.map((d: { rule: string }) => d.rule);
    expect(rules([])).not.toContain('MANIFEST_PROPS');
    expect(rules(['--source', './kit', '--source', './ui'])).toContain('MANIFEST_PROPS');
  });
});
