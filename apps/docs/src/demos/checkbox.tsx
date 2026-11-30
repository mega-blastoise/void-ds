import { Checkbox, Choice, ChoiceDescription, ChoiceLabel, ChoiceText, Fieldset, FieldsetLegend, Radio, RadioGroup, Stack } from '@void-ds/react';

export function Checkboxes() {
  return (
    <Fieldset style={{ maxWidth: 420 }}>
      <FieldsetLegend>Email me about</FieldsetLegend>
      <Choice><Checkbox defaultChecked /><ChoiceText><ChoiceLabel>Comments</ChoiceLabel><ChoiceDescription>When someone replies to your post.</ChoiceDescription></ChoiceText></Choice>
      <Choice><Checkbox checked="indeterminate" /><ChoiceLabel>Some team activity</ChoiceLabel></Choice>
      <Choice><Checkbox disabled /><ChoiceText><ChoiceLabel>SMS</ChoiceLabel><ChoiceDescription>Needs a verified phone number.</ChoiceDescription></ChoiceText></Choice>
    </Fieldset>
  );
}

export function Radios() {
  return (
    <Stack gap={6}>
      <RadioGroup aria-label="Visibility" defaultValue="team">
        <Choice><Radio value="private" /><ChoiceLabel>Private</ChoiceLabel></Choice>
        <Choice><Radio value="team" /><ChoiceLabel>Team</ChoiceLabel></Choice>
        <Choice><Radio value="public" disabled /><ChoiceLabel>Public (disabled)</ChoiceLabel></Choice>
      </RadioGroup>
      <RadioGroup aria-label="Plan" defaultValue="pro" style={{ maxWidth: 380 }}>
        <Choice variant="card"><Radio value="free" /><ChoiceText><ChoiceLabel>Free</ChoiceLabel><ChoiceDescription>Up to 3 projects.</ChoiceDescription></ChoiceText></Choice>
        <Choice variant="card"><Radio value="pro" /><ChoiceText><ChoiceLabel>Pro</ChoiceLabel><ChoiceDescription>Unlimited projects and history.</ChoiceDescription></ChoiceText></Choice>
      </RadioGroup>
    </Stack>
  );
}
