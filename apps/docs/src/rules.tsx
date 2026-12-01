// ```rules fence: renders rules v2 from @void-ds/knowledge.
//   ```rules```                    all active rules
//   ```rules scope:content```      by scope
//   ```rules ID_ONE ID_TWO```      by id
import { RULES, type Rule, type RuleCheck } from '@void-ds/knowledge';
import { Badge, Code, Pre } from '@void-ds/react';
import { Fragment } from 'react';
import { inline } from './inline';

const LEVEL_TONE = { MUST: 'danger', MUST_NOT: 'danger', SHOULD: 'warning', SHOULD_NOT: 'warning' } as const;

function Check({ c }: { c: RuleCheck }) {
  const label = c.kind === 'judgement' ? 'judgement (reviewer)' : c.kind === 'gate' ? c.command : `${c.kind}: ${c.rule}`;
  const planned = c.kind !== 'judgement' && c.phase;
  return <Badge variant={planned ? 'outline' : 'soft'} tone={planned ? 'neutral' : 'info'} size="sm">{label}{planned ? ` (${c.phase})` : ''}</Badge>;
}

function One({ r }: { r: Rule }) {
  const id = `rule-${r.id.toLowerCase()}`;
  return (
    <section className="docs-rule" aria-labelledby={id}>
      <h3 id={id} className="docs-anchor">
        <Code>{r.id}</Code>
        <a href={`#${id}`} className="docs-anchor__link" aria-label={`Link to ${r.id}`}>#</a>
      </h3>
      <p className="docs-api__facts">
        <Badge tone={LEVEL_TONE[r.level]} variant="soft" size="sm">{r.level.replace('_', ' ')}</Badge>
        {r.scope.map((s) => <Badge key={s} variant="outline" size="sm">{s}</Badge>)}
      </p>
      <p><strong>{inline(r.text)}</strong></p>
      <p>{inline(r.rationale)}{r.fix && <> <em>Fix:</em> {inline(r.fix)}</>}</p>
      <p className="docs-api__facts"><span className="docs-rule__label">Checked by</span>{r.checks.map((c, i) => <Check key={i} c={c} />)}</p>
      {r.examples.map((e, i) => (
        <Fragment key={i}>
          <Pre data-language="tsx" data-verdict="bad"><code>{`// ✗ ${e.bad}`}</code></Pre>
          <Pre data-language="tsx" data-verdict="good"><code>{`// ✓ ${e.good}`}</code></Pre>
        </Fragment>
      ))}
    </section>
  );
}

export function Rules({ spec }: { spec: string }) {
  const words = spec.split(/\s+/).filter(Boolean);
  const scope = words.find((w) => w.startsWith('scope:'))?.slice(6);
  const ids = words.filter((w) => !w.includes(':'));
  const rules = RULES.filter((r) => !r.deprecated && (!scope || r.scope.includes(scope as never)) && (!ids.length || ids.includes(r.id)));
  for (const id of ids) if (!RULES.some((r) => r.id === id)) throw new Error(`rules block: unknown rule ${id}`);
  return <div className="docs-rules">{rules.map((r) => <One key={r.id} r={r} />)}</div>;
}
