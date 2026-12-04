// API reference rendered from @void-ds/react's manifest (the same file agents
// read), so prop tables, keyboard maps and do/don't guidance can't drift from
// the component metas.

import manifest from '@void-ds/react/manifest';
import { Badge, Card, CardHeader, CardTitle, Code, Grid, Kbd, Stack, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@void-ds/react';
import { slugify } from './content';
import { refHref, ruleHref } from './xref';
import { inline } from './inline';

interface PropMeta { type?: string; values?: string[]; default?: string | number | boolean; attribute?: string; description?: string; required?: boolean }
interface ComponentMeta {
  name: string;
  intent?: { purpose: string; useWhen: string[]; avoidWhen?: { when: string; use: string }[]; alternatives?: string[] };
  composition?: { requires?: string[] };
  antiPatterns?: { id: string; description: string; rule?: string }[];
  tier?: string;
  status?: string;
  radix?: string;
  element?: string;
  css?: string;
  description?: string;
  anatomy?: Record<string, string>;
  props?: Record<string, PropMeta>;
  states?: string[];
  a11y?: { keyboard?: Record<string, string>; notes?: string[] };
  do?: string[];
  dont?: string[];
}

const byName = new Map((manifest as unknown as { components: ComponentMeta[] }).components.map((c) => [c.name, c]));
export const componentNames = (): string[] => [...byName.keys()];
export const componentMeta = (name: string): ComponentMeta | undefined => byName.get(name);

/** A component or pattern reference, linked when the docs cover it. */
function Ref({ name }: { name: string }) {
  const href = refHref(name);
  return href ? <a href={href}><Code>{name}</Code></a> : <Code>{name}</Code>;
}

/** "⌘ K" / "Enter / Space" → <Kbd> runs. */
function Keys({ combo }: { combo: string }) {
  return (
    <span className="docs-keys">
      {combo.split(/\s+/).map((k, i) => (k === '/' ? <span key={i} className="docs-keys__or">or</span> : <Kbd key={i}>{k}</Kbd>))}
    </span>
  );
}

function One({ meta }: { meta: ComponentMeta }) {
  const props = Object.entries(meta.props ?? {});
  const keyboard = Object.entries(meta.a11y?.keyboard ?? {});
  const anatomy = Object.entries(meta.anatomy ?? {});
  return (
    <section className="docs-api" aria-labelledby={`api-${slugify(meta.name)}`}>
      <h3 id={`api-${slugify(meta.name)}`} className="docs-anchor">
        <Code>{`<${meta.name}>`}</Code>
        <a href={`#api-${slugify(meta.name)}`} className="docs-anchor__link" aria-label={`Link to ${meta.name} API`}>#</a>
      </h3>
      {meta.intent?.purpose && <p><strong>{meta.intent.purpose}</strong></p>}
      {meta.description && <p>{meta.description}</p>}
      {meta.intent && (
        <Grid cols={2} gap={3} className="docs-dodont">
          <Card variant="subtle" size="sm">
            <CardHeader><CardTitle>Use it for</CardTitle></CardHeader>
            <Stack gap={2} asChild><ul>{meta.intent.useWhen.map((u) => <li key={u}>{inline(u)}</li>)}</ul></Stack>
          </Card>
          <Card variant="subtle" size="sm">
            <CardHeader><CardTitle>Use something else</CardTitle></CardHeader>
            <Stack gap={2} asChild><ul>{(meta.intent.avoidWhen ?? []).map((a) => <li key={a.when}>{inline(a.when)} → <Ref name={a.use} /></li>)}</ul></Stack>
          </Card>
        </Grid>
      )}
      {meta.composition?.requires?.length ? <p className="docs-api__facts"><span className="docs-rule__label">Requires</span>{meta.composition.requires.map((r) => <Code key={r}>{r}</Code>)}</p> : null}
      <p className="docs-api__facts">
        {meta.status && <Badge tone={meta.status === 'stable' ? 'success' : 'warning'} variant="soft" size="sm">{meta.status}</Badge>}
        {meta.radix && <Badge variant="outline" size="sm">Radix {meta.radix}</Badge>}
        {meta.element && <Badge variant="outline" size="sm">&lt;{meta.element}&gt;</Badge>}
        {meta.css && <Badge variant="outline" size="sm">{meta.css.replace('@void-ds/css/', '')}</Badge>}
      </p>

      {props.length > 0 && (
        <Table size="sm" className="docs-table" aria-label={`${meta.name} props`}>
          <TableHeader><TableRow><TableHead>Prop</TableHead><TableHead>Type</TableHead><TableHead>Default</TableHead><TableHead>Description</TableHead></TableRow></TableHeader>
          <TableBody>
            {props.map(([name, p]) => (
              <TableRow key={name}>
                <TableCell><Code>{name}</Code></TableCell>
                <TableCell className="docs-api__type">{p.values ? p.values.map((v) => <Code key={v}>{JSON.stringify(v)}</Code>) : <Code>{p.type ?? '—'}</Code>}</TableCell>
                <TableCell>{p.default !== undefined ? <Code>{String(p.default)}</Code> : '—'}</TableCell>
                <TableCell>{p.description}{p.attribute && <> Sets <Code>{p.attribute}</Code>.</>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {keyboard.length > 0 && (
        <Table size="sm" className="docs-table" aria-label={`${meta.name} keyboard`}>
          <TableHeader><TableRow><TableHead>Keys</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
          <TableBody>{keyboard.map(([k, v]) => <TableRow key={k}><TableCell><Keys combo={k} /></TableCell><TableCell>{v}</TableCell></TableRow>)}</TableBody>
        </Table>
      )}
      {meta.a11y?.notes?.length ? <ul>{meta.a11y.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}

      {anatomy.length > 0 && (
        <p className="docs-api__anatomy">
          <span>Anatomy</span>
          {anatomy.map(([part, sel]) => <Code key={part} title={part}>{sel}</Code>)}
        </p>
      )}

      {meta.antiPatterns?.length ? (
        <>
        <p className="docs-rule__label">Common mistakes</p>
        <ul className="docs-antipatterns">
          {meta.antiPatterns.map((a) => <li key={a.id}>{inline(a.description)}{a.rule && <> <a href={ruleHref(a.rule)}><Code>{a.rule}</Code></a></>}</li>)}
        </ul>
        </>
      ) : null}

      {(meta.do?.length || meta.dont?.length) ? (
        <Grid cols={2} gap={3} className="docs-dodont">
          <Card variant="subtle" size="sm">
            <CardHeader><CardTitle><Badge tone="success" variant="soft">Do</Badge></CardTitle></CardHeader>
            <Stack gap={2} asChild><ul>{(meta.do ?? []).map((d) => <li key={d}>{d}</li>)}</ul></Stack>
          </Card>
          <Card variant="subtle" size="sm">
            <CardHeader><CardTitle><Badge tone="danger" variant="soft">Don’t</Badge></CardTitle></CardHeader>
            <Stack gap={2} asChild><ul>{(meta.dont ?? []).map((d) => <li key={d}>{d}</li>)}</ul></Stack>
          </Card>
        </Grid>
      ) : null}
    </section>
  );
}

export function Api({ names }: { names: string[] }) {
  return (
    <div className="docs-api-group">
      {names.map((n) => {
        const meta = byName.get(n);
        if (!meta) throw new Error(`api block: no component "${n}" in @void-ds/react/manifest`);
        return <One key={n} meta={meta} />;
      })}
    </div>
  );
}
