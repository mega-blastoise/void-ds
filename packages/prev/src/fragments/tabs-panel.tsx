import { Card, CardBody, Prose, Tabs, TabsContent, TabsList, TabsTrigger } from '@void-ds/react';
import { z } from 'zod';
import { voidFragment, type VoidFragment } from '../define';

const Section = z.object({ value: z.string(), label: z.string(), body: z.string() });

export const tabsPanel: VoidFragment = voidFragment({
  id: 'void-tabs-panel',
  name: 'Tabs panel',
  summary: 'Related sections of text behind tabs (overview, details, history), one visible at a time. The selected tab is a prop, so a binding or mutation switches it.',
  tags: ['tabs', 'sections', 'overview', 'details', 'panel', 'switch'],
  props: z.object({
    label: z.string().default('Sections'),
    value: z.string().default(''),
  }),
  data: { sections: { source: 'sections', schema: z.array(Section).min(1) } },
  interactions: { select: z.object({ value: z.string() }) },
  example: {
    props: { label: 'Project', value: 'overview' },
    data: {
      sections: [
        { value: 'overview', label: 'Overview', body: 'Northwind replaces the legacy billing flow with a single checkout.\n\nLaunch is planned for March.' },
        { value: 'risks', label: 'Risks', body: 'Card processor migration is the critical path.' },
      ],
    },
  },
  render({ props, data, on }) {
    const sections = data.sections ?? [];
    const value = sections.some((s) => s.value === props.value) ? props.value : sections[0]?.value;
    return (
      <Card>
        <CardBody>
          <Tabs value={value}>
            <TabsList aria-label={props.label}>
              {sections.map((s) => <TabsTrigger key={s.value} value={s.value} {...on('select', { value: s.value })}>{s.label}</TabsTrigger>)}
            </TabsList>
            {sections.map((s) => (
              <TabsContent key={s.value} value={s.value}>
                <Prose size="sm">{s.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</Prose>
              </TabsContent>
            ))}
          </Tabs>
        </CardBody>
      </Card>
    );
  },
});
