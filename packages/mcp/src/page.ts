// Response budget (SPEC-AGENTIC §6, P2): every tool answer is capped at about
// 4k tokens. Longer answers are cut at a line boundary and end with a cursor
// the agent passes back to get the next page.

/** ≈ 4k tokens at ~3.6 characters per token for this kind of Markdown + code. */
export const PAGE_CHARS = 14_000;

export function paginate(text: string, cursor?: string, limit = PAGE_CHARS): { text: string; next?: string } {
  const start = cursor ? Math.max(0, Number.parseInt(cursor, 10) || 0) : 0;
  if (start >= text.length) return { text: '(end of results)' };
  if (text.length - start <= limit) return { text: text.slice(start) };
  let end = text.lastIndexOf('\n', start + limit);
  if (end <= start) end = start + limit;
  const next = String(end + 1);
  return { text: `${text.slice(start, end)}\n\n… more: call again with cursor "${next}"`, next };
}
