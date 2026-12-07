import { Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Choice, ChoiceLabel, Field, FieldHint, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, Stack, Switch, Textarea } from '@void-ds/react';
import { z } from 'zod';
import { Primitive, voidFragment, type VoidFragment } from '../define';
import { labelFor } from '../format';

const FieldSpec = z.object({
  key: z.string(),
  label: z.string().optional(),
  type: z.enum(['text', 'email', 'number', 'url', 'tel', 'textarea', 'select', 'switch', 'checkbox']).default('text'),
  /** select only. */
  options: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  required: z.boolean().default(false),
  hint: z.string().optional(),
  autoComplete: z.string().optional(),
});

/**
 * A form from a field list (the Zod-object-to-form mapping of SPEC-AGENTIC §7.2,
 * expressed as data so an agent can compose it). Every control is wired through
 * Field + Label (FIELD_WIRING). prev frames are server-rendered without
 * hydration, so field values don't travel with the submit interaction yet: see
 * the upstream proposals in this package's README.
 */
export const recordForm: VoidFragment = voidFragment({
  id: 'void-record-form',
  name: 'Record form',
  pattern: 'settings-page',
  summary: 'A form for creating or editing one record: labelled fields (text, number, select, switch, checkbox) and one submit action.',
  tags: ['form', 'edit', 'create', 'settings', 'input', 'fields', 'record'],
  props: z.object({
    title: z.string().default(''),
    description: z.string().default(''),
    fields: z.array(FieldSpec).default([]),
    submitLabel: z.string().default('Save changes'),
    cancelLabel: z.string().default(''),
  }),
  data: { values: { source: 'values', schema: z.record(z.string(), Primitive), required: false } },
  interactions: { submit: z.object({}), cancel: z.object({}) },
  example: {
    props: {
      title: 'Workspace',
      description: 'Saved when you press Save changes.',
      fields: [
        { key: 'name', label: 'Workspace name', required: true },
        { key: 'visibility', label: 'Default visibility', type: 'select', options: [{ value: 'private', label: 'Private' }, { value: 'team', label: 'Team' }, { value: 'public', label: 'Public' }] },
        { key: 'digest', label: 'Weekly digest', type: 'switch', hint: 'A Monday summary of activity.' },
      ],
      cancelLabel: 'Cancel',
    },
    data: { values: { name: 'Northwind', visibility: 'team', digest: true } },
  },
  render({ props, data, on }) {
    const values = data.values ?? {};
    const str = (k: string) => (values[k] === null || values[k] === undefined ? undefined : String(values[k]));
    return (
      <Card asChild>
        <form aria-label={props.title || 'Form'}>
          {props.title ? (
            <CardHeader><div><CardTitle>{props.title}</CardTitle>{props.description ? <CardDescription>{props.description}</CardDescription> : null}</div></CardHeader>
          ) : null}
          <CardBody>
            <Stack gap={4}>
              {props.fields.map((f) => {
                const label = f.label ?? labelFor(f.key);
                if (f.type === 'switch' || f.type === 'checkbox') {
                  const Control = f.type === 'switch' ? Switch : Checkbox;
                  return (
                    <Field key={f.key}>
                      <Choice>
                        <Control name={f.key} defaultChecked={values[f.key] === true} />
                        <ChoiceLabel>{label}</ChoiceLabel>
                      </Choice>
                      {f.hint ? <FieldHint>{f.hint}</FieldHint> : null}
                    </Field>
                  );
                }
                return (
                  <Field key={f.key} required={f.required}>
                    <Label>{label}</Label>
                    {f.type === 'select' ? (
                      <Select name={f.key} defaultValue={str(f.key)}>
                        <SelectTrigger placeholder="Choose one" />
                        <SelectContent>{f.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                      </Select>
                    ) : f.type === 'textarea' ? (
                      <Textarea name={f.key} defaultValue={str(f.key)} />
                    ) : (
                      <Input name={f.key} type={f.type} defaultValue={str(f.key)} autoComplete={f.autoComplete} />
                    )}
                    {f.hint ? <FieldHint>{f.hint}</FieldHint> : null}
                  </Field>
                );
              })}
            </Stack>
          </CardBody>
          <CardFooter>
            {props.cancelLabel ? <Button type="button" variant="secondary" {...on('cancel', {})}>{props.cancelLabel}</Button> : null}
            <Button type="button" {...on('submit', {})}>{props.submitLabel}</Button>
          </CardFooter>
        </form>
      </Card>
    );
  },
});
