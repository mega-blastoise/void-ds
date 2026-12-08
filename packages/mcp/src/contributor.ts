// Contributor mode (SPEC-AGENTIC §6.3, `--repo`): impact analysis and gates for
// changing Void DS itself. Only registered when the server runs against a
// void-ds monorepo checkout. void_gate runs the repo's own gate commands, which
// may rebuild dist/ outputs; nothing else here writes.
import { execFile } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { McpServer } from "./rpc/mcp";
import * as z from "zod";
import { closest, component, DATA } from "./data";
import { paginate } from "./page";

export const GATES: Record<string, { command: string[]; what: string }> = {
  contrast: {
    command: ["bun", "run", "--cwd", "packages/tokens", "check"],
    what: "tokens build + contrast gate (23 pairs × brand × mode)",
  },
  refs: {
    command: ["bun", "run", "--cwd", "packages/css", "check"],
    what: "component CSS references only known tokens and its own vars",
  },
  manifest: {
    command: ["bun", "run", "check:manifest"],
    what: "metas, stories per state, tests, knowledge cross-references",
  },
  design: {
    command: ["bun", "run", "docs:design", "--check"],
    what: "DESIGN.md and README.agent.md are up to date",
  },
  docs: {
    command: ["bun", "run", "--cwd", "apps/docs", "test"],
    what: "docs site builds and every component has a page",
  },
  void: {
    command: ["bun", "run", "check:void"],
    what: "void-ds check over the docs site and stories",
  },
};

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const walk = (dir: string, ext: RegExp, out: string[] = []): string[] => {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (
      e.name === "node_modules" ||
      e.name === "dist" ||
      e.name.startsWith(".")
    )
      continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, ext, out);
    else if (ext.test(e.name)) out.push(p);
  }
  return out;
};

/** The component folder whose *.meta.ts declares `name`. */
function componentDir(repo: string, name: string): string | undefined {
  const comps = join(repo, "packages/react/src/components");
  for (const d of existsSync(comps) ? readdirSync(comps) : []) {
    const dir = join(comps, d);
    for (const f of existsSync(dir) ? readdirSync(dir) : []) {
      if (
        f.endsWith(".meta.ts") &&
        new RegExp(`name:\\s*['"]${name}['"]`).test(
          readFileSync(join(dir, f), "utf8"),
        )
      )
        return dir;
    }
  }
  return undefined;
}

export function storyStates(repo: string, name: string) {
  const c = component(name);
  if (!c) return undefined;
  const dir = componentDir(repo, c.name);
  const story = dir
    ? readdirSync(dir).find((f) => f.endsWith(".stories.tsx"))
    : undefined;
  const src =
    story && dir ? readFileSync(join(dir, story), "utf8").toLowerCase() : "";
  // same test as scripts/check-manifest.ts
  const missing = c.states.filter((s) => {
    const w = s.split("-");
    return ![s, w.join(" "), w.at(-1)!].some((x) =>
      src.includes(x.toLowerCase()),
    );
  });
  return {
    component: c.name,
    stories: story && dir ? relative(repo, join(dir, story)) : null,
    states: c.states,
    missing,
  };
}

/** sys tokens behind the shared `--void-tone-*` slots (components with a tone read them indirectly). */
function toneTokens(repo: string): string[] {
  const f = join(repo, "packages/css/src/components/shared.css");
  return existsSync(f)
    ? [
        ...new Set(
          readFileSync(f, "utf8").match(/--void-sys-[a-z0-9-]+/g) ?? [],
        ),
      ]
    : [];
}
const stylesheet = (repo: string, css: string) =>
  join(repo, "packages/css/src/components", css.split("/").at(-1)!);
const usesTone = (repo: string, css: string) =>
  existsSync(stylesheet(repo, css)) &&
  readFileSync(stylesheet(repo, css), "utf8").includes("--void-tone-");
/** Direct reads plus the tone slots, for components whose CSS reads `--void-tone-*`. */
const readsOf = (
  repo: string,
  c: { css: string; tokens: { reads: string[] } },
) => [
  ...new Set([
    ...c.tokens.reads,
    ...(usesTone(repo, c.css) ? toneTokens(repo) : []),
  ]),
];

export function impact(repo: string, target: string) {
  const rel = (p: string) => relative(repo, p);
  const docs = walk(join(repo, "apps/docs/content"), /\.md$/);
  const demos = walk(join(repo, "apps/docs/src/demos"), /\.tsx$/);
  const c = component(target);
  if (c) {
    const dir = componentDir(repo, c.name);
    const uses = new RegExp(`<${c.name}[\\s>/]|\\bapi ${c.name}\\b`);
    const all = readsOf(repo, c);
    const reads = all.map((t) => t.replace(/^--void-sys-color-/, ""));
    return {
      kind: "component",
      name: c.name,
      source: dir ? readdirSync(dir).sort().map((f) => rel(join(dir, f))) : [],
      stylesheet: `packages/css/src/components/${c.css.split("/").at(-1)}`,
      element: c.element
        ? {
            tag: c.element,
            files: walk(join(repo, "packages/elements/src"), /\.ts$/)
              .filter((f) => readFileSync(f, "utf8").includes(c.element!))
              .map(rel),
          }
        : null,
      docs: docs.filter((f) => uses.test(readFileSync(f, "utf8"))).map(rel),
      demos: demos.filter((f) => uses.test(readFileSync(f, "utf8"))).map(rel),
      patterns: DATA.patterns
        .filter((p) => p.components.includes(c.name))
        .map((p) => p.id),
      composedBy: DATA.components
        .filter(
          (x) =>
            x.name !== c.name &&
            JSON.stringify(x.composition ?? {}).includes(`"${c.name}"`),
        )
        .map((x) => x.name),
      sysTokens: c.tokens.reads,
      viaTone: usesTone(repo, c.css)
        ? all.filter((t) => !c.tokens.reads.includes(t))
        : [],
      brands: DATA.brands.map((b) => b.id), // every brand restyles a component through the sys tokens it reads
      contrastPairs: DATA.pairs
        .filter((p) => reads.includes(p.fg) || reads.includes(p.bg))
        .map((p) => `${p.fg} on ${p.bg} (${p.label})`),
      gates: ["refs", "manifest", "design", "docs", "void"],
    };
  }
  const name = target.startsWith("--")
    ? target
    : `--void-sys-${target.includes("-") && !/^(color|space|radius|font|shadow|size)-/.test(target) ? `color-${target}` : target}`;
  const tok = DATA.tokens.find((t) => t.name === name);
  if (!tok) return undefined;
  const role = name.replace(/^--void-sys-color-/, "");
  const css = walk(join(repo, "packages/css/src"), /\.css$/);
  return {
    kind: "token",
    name,
    description: tok.description,
    components: DATA.components
      .filter((x) => readsOf(repo, x).includes(name))
      .map((x) => x.name),
    stylesheets: css
      .filter((f) => readFileSync(f, "utf8").includes(name))
      .map(rel),
    docs: docs.filter((f) => readFileSync(f, "utf8").includes(name)).map(rel),
    valuesByBrand: tok.values ?? (tok.value ? { all: tok.value } : {}),
    contrastPairs: DATA.pairs
      .filter((p) => p.fg === role || p.bg === role)
      .map((p) => `${p.fg} on ${p.bg} ≥ ${p.min} (${p.label})`),
    gates: ["contrast", "refs", "design"],
  };
}

export function runGate(
  repo: string,
  name: string,
): Promise<{
  gate: string;
  ok: boolean;
  exitCode: number;
  failures: string[];
  tail: string;
}> {
  const g = GATES[name]!;
  return new Promise((done) => {
    execFile(
      g.command[0]!,
      g.command.slice(1),
      {
        cwd: repo,
        timeout: 600_000,
        maxBuffer: 32 * 1024 * 1024,
        env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
      },
      (err, stdout, stderr) => {
        const out = `${stdout}\n${stderr}`;
        const exitCode = err
          ? typeof err.code === "number"
            ? err.code
            : 1
          : 0;
        const failures = out
          .split("\n")
          .filter(
            (l) =>
              /✗|\berror\b|\bfail(ed)?\b|^\s+\S.*: /i.test(l) &&
              !/\b0 fail\b|0 error/.test(l),
          )
          .map((l) => l.trim())
          .slice(0, 60);
        done({
          gate: name,
          ok: exitCode === 0,
          exitCode,
          failures: exitCode === 0 ? [] : failures,
          tail: out.trim().split("\n").slice(-15).join("\n"),
        });
      },
    );
  });
}

export function registerContributorTools(
  server: McpServer,
  repo: string,
): void {
  const names = DATA.components.map((c) => c.name);
  server.registerTool(
    "void_impact",
    {
      title: "Impact of changing a component or token",
      description:
        "Contributor mode. What a change to a component or sys token touches: source, stylesheet, element, docs pages, demos, patterns, brands, contrast pairs, and the gates to run.",
      inputSchema: z.object({
        target: z
          .string()
          .describe(
            'Component name ("Button") or sys token ("--void-sys-color-accent", "accent-fg")',
          ),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ target }) => {
      const r = impact(repo, target);
      if (!r)
        return {
          ...text(
            `"${target}" is neither a component nor a sys token. Components like: ${closest(target, names).join(", ")}.`,
          ),
          isError: true,
        };
      return text(paginate(JSON.stringify(r, null, 1)).text);
    },
  );

  server.registerTool(
    "void_gate",
    {
      title: "Run a repo gate",
      description: `Contributor mode. Run one gate and get structured failures. Gates: ${Object.entries(
        GATES,
      )
        .map(([k, g]) => `${k} (${g.what})`)
        .join(
          "; ",
        )}. Gates may rebuild dist/ outputs; they never edit sources.`,
      inputSchema: z.object({
        name: z.enum(Object.keys(GATES) as [string, ...string[]]),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ name }) =>
      text(paginate(JSON.stringify(await runGate(repo, name), null, 1)).text),
  );

  server.registerTool(
    "void_story_states",
    {
      title: "Missing state stories",
      description:
        "Contributor mode. The states a component declares that no story shows (the check:manifest test).",
      inputSchema: z.object({ component: z.string() }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ component: name }) => {
      const r = storyStates(repo, name);
      if (!r)
        return {
          ...text(
            `No component "${name}". Did you mean ${closest(name, names).join(", ")}?`,
          ),
          isError: true,
        };
      return text(JSON.stringify(r, null, 1));
    },
  );
}
