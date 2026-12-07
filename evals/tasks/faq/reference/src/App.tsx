import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Container, Heading } from '@void-ds/react';

const faqs = [
  ['When am I charged?', 'On the first day of each billing period, for every member on the workspace.'],
  ['Can I change plans?', 'Yes. Upgrades apply now and are prorated; downgrades apply at the next period.'],
  ['Do you offer refunds?', 'Within 14 days of a charge, contact support and we’ll refund it.'],
  ['Where are my invoices?', 'Under Settings › Billing. Each one can be downloaded as a PDF.'],
];

export default function App() {
  return (
    <Container size="sm">
      <Heading level={1} size={3}>Billing questions</Heading>
      <Accordion type="single" collapsible>
        {faqs.map(([q, a]) => (
          <AccordionItem key={q} value={q!}>
            <AccordionTrigger>{q}</AccordionTrigger>
            <AccordionContent>{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Container>
  );
}
