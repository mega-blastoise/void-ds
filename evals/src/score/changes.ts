// What the agent changed: files and added lines against the eval-base tag.
// Only app sources count; agent config (AGENTS.md, skills, MCP config) and
// the harness's .eval/ directory are ignored.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_TAG, git } from '../workspace';

export const SOURCE = /\.(tsx|jsx|ts|js|mjs|css|html)$/;
const IGNORED = /^(node_modules|\.eval|\.claude|\.agents|\.codex|\.cursor)\//;

export interface Changes {
  /** Workspace-relative paths of changed or new source files that still exist. */
  files: string[];
  /** Lines added across those files (new files count every line). */
  added: number;
}

export function changesOf(dir: string): Changes {
  const files = new Set<string>();
  let added = 0;
  for (const line of git(dir, 'diff', '--numstat', BASE_TAG).split('\n').filter(Boolean)) {
    const [a, , path] = line.split('\t');
    if (!path || !SOURCE.test(path) || IGNORED.test(path)) continue;
    files.add(path);
    added += Number(a) || 0;
  }
  for (const path of git(dir, 'ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean)) {
    if (!SOURCE.test(path) || IGNORED.test(path)) continue;
    files.add(path);
    added += readFileSync(join(dir, path), 'utf8').split('\n').filter((l) => l.trim()).length;
  }
  const existing = git(dir, 'ls-files', '--cached', '--others', '--exclude-standard').split('\n');
  return { files: [...files].filter((f) => existing.includes(f)).sort(), added };
}
