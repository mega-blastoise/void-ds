// API reference rendered from @void-ds/react's manifest (the same file agents
// read), so prop tables, keyboard maps and do/don't guidance can't drift from
// the component metas.

import manifest from '@void-ds/react/manifest';
import { Badge, Card, CardHeader, CardTitle, Code, Grid, Kbd, Stack } from '@void-ds/react';
import { slugify } from './content';

interface PropMeta { type?: string; values?: string[]; default?: string | number | boolean; attribute?: string; description?: string; required?: boolean }
interface ComponentMeta {
  name: string;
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
      {meta.description && <p>{meta.description}</p>}
      <p className="docs-api__facts">
        {meta.status && <Badge tone={meta.status === 'stable' ? 'success' : 'warning'} variant="soft" size="sm">{meta.status}</Badge>}
        {meta.radix && <Badge variant="outline" size="sm">Radix {meta.radix}</Badge>}
        {meta.element && <Badge variant="outline" size="sm">&lt;{meta.element}&gt;</Badge>}
        {meta.css && <Badge variant="outline" size="sm">{meta.css.replace('@void-ds/css/', '')}</Badge>}
      </p>

      {props.length > 0 && (
        <div className="docs-table">
          <table>
            <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
            <tbody>
              {props.map(([name, p]) => (
                <tr key={name}>
                  <td><Code>{name}</Code></td>
                  <td className="docs-api__type">{p.values ? p.values.map((v) => <Code key={v}>{JSON.stringify(v)}</Code>) : <Code>{p.type ?? '—'}</Code>}</td>
                  <td>{p.default !== undefined ? <Code>{String(p.default)}</Code> : '—'}</td>
                  <td>{p.description}{p.attribute && <> Sets <Code>{p.attribute}</Code>.</>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {keyboard.length > 0 && (
        <div className="docs-table">
          <table>
            <thead><tr><th>Keys</th><th>Action</th></tr></thead>
            <tbody>{keyboard.map(([k, v]) => <tr key={k}><td><Keys combo={k} /></td><td>{v}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      {meta.a11y?.notes?.length ? <ul>{meta.a11y.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}

      {anatomy.length > 0 && (
        <p className="docs-api__anatomy">
          <span>Anatomy</span>
          {anatomy.map(([part, sel]) => <Code key={part} title={part}>{sel}</Code>)}
        </p>
      )}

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
