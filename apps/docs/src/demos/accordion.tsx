import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@void-ds/react';

export function Faq() {
  return (
    <Accordion type="single" collapsible defaultValue="brand" style={{ maxWidth: 520 }}>
      <AccordionItem value="brand">
        <AccordionTrigger>What counts as a brand?</AccordionTrigger>
        <AccordionContent>A named set of sys-token overrides, scoped to [data-void-brand].</AccordionContent>
      </AccordionItem>
      <AccordionItem value="mode">
        <AccordionTrigger>Are modes separate stylesheets?</AccordionTrigger>
        <AccordionContent>No. Every colour role is a light-dark() pair, so one stylesheet serves both.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="old" disabled>
        <AccordionTrigger>Legacy themes (disabled)</AccordionTrigger>
        <AccordionContent>…</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function Enclosed() {
  return (
    <Accordion type="multiple" variant="enclosed" defaultValue={['a']} style={{ maxWidth: 520 }}>
      <AccordionItem value="a">
        <AccordionTrigger>Can I use only the CSS?</AccordionTrigger>
        <AccordionContent>Yes. @void-ds/css styles plain HTML with classes and data attributes.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Do I need React?</AccordionTrigger>
        <AccordionContent>No. @void-ds/elements renders the same markup as custom elements.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
