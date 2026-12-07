// Token budgets for the agent-facing projections (SPEC-AGENTIC §4, P2).
// No tokenizer is bundled: estimate conservatively at 3.5 characters per
// token (Markdown with code runs denser than prose's ~4).
export const estimateTokens = (text: string): number => Math.ceil(text.length / 3.5);

export const BUDGETS = {
  /** T0 steering block written into AGENTS.md / CLAUDE.md / .cursor rules. */
  steering: 1_200,
  /** T1: each SKILL.md (references load lazily and aren't counted). */
  skill: 5_000,
  /** T3: DESIGN.md. */
  design: 20_000,
} as const;
