import { Choice, ChoiceDescription, ChoiceLabel, ChoiceText, Switch } from '@void-ds/react';

export function Sizes() {
  return (
    <div className="docs-row">
      <Switch size="sm" aria-label="Small" defaultChecked />
      <Switch aria-label="Medium" defaultChecked />
      <Switch size="lg" aria-label="Large" defaultChecked />
      <Switch aria-label="Off" />
      <Switch aria-label="Disabled" disabled />
    </div>
  );
}

export function WithLabel() {
  return (
    <Choice style={{ display: 'flex', justifyContent: 'space-between', maxWidth: 420 }}>
      <ChoiceText>
        <ChoiceLabel>Reduce motion</ChoiceLabel>
        <ChoiceDescription>Shortens transitions across the app.</ChoiceDescription>
      </ChoiceText>
      <Switch />
    </Choice>
  );
}
