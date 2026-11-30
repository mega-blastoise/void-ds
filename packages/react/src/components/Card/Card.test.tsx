import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle } from '.';
import { Badge } from '../Badge';
import { Container, Grid, Separator, Stack } from '../Layout';
import { Code, Heading, Kbd, Text } from '../Typography';
import { Prose } from '../Prose';
import { Link } from '../Link';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';

describe('T1 foundations', () => {
  test('Card slots and interactive asChild', async () => {
    const { container } = render(
      <Card asChild interactive variant="elevated">
        <a href="/d/1">
          <CardHeader><div><CardTitle>Gardevoir ex</CardTitle><CardDescription>60 cards</CardDescription></div></CardHeader>
          <CardBody><Text size="sm">Psychic engine.</Text></CardBody>
          <CardFooter align="between"><Badge tone="success">Legal</Badge></CardFooter>
        </a>
      </Card>,
    );
    const link = screen.getByRole('link');
    expect(link.className).toBe('void-card');
    expect(link.dataset).toMatchObject({ interactive: '', variant: 'elevated' });
    expect(screen.getByRole('heading', { level: 3, name: 'Gardevoir ex' }).className).toBe('void-card__title');
    expect(container.querySelector('.void-card__footer')!.getAttribute('data-align')).toBe('between');
    await expectNoAxeViolations(container);
  });

  test('Heading level vs size; Text tone; Badge defaults', () => {
    render(<><Heading level={1} size={3}>Title</Heading><Text tone="muted">meta</Text><Badge>Draft</Badge></>);
    const h = screen.getByRole('heading', { level: 1 });
    expect(h.dataset.size).toBe('3');
    expect(screen.getByText('meta').dataset.tone).toBe('muted');
    const badge = screen.getByText('Draft');
    expect(badge.hasAttribute('data-variant')).toBe(false);
  });

  test('Spinner is a labelled status unless hidden; VisuallyHidden keeps text in the a11y tree', () => {
    render(<><Spinner size="lg" label="Loading decks" /><Spinner aria-hidden="true" /><VisuallyHidden>Only for screen readers</VisuallyHidden></>);
    const s = screen.getByRole('status', { name: 'Loading decks' });
    expect(s.dataset.size).toBe('lg');
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByText('Only for screen readers').className).toContain('void-visually-hidden');
  });

  test('Layout primitives, separators, prose, code, kbd, link', async () => {
    const { container } = render(
      <Container size="sm">
        <Stack gap={2}><Grid cols={2} gap={3}><span>a</span><span>b</span></Grid></Stack>
        <Separator variant="strong" />
        <Prose asChild size="lg"><article><p>Hi <Code>x</Code> <Kbd>K</Kbd> <Link href="/">home</Link></p></article></Prose>
      </Container>,
    );
    expect(container.querySelector('.void-grid')!.getAttribute('style')).toContain('--void-grid-cols: 2');
    expect(container.querySelector('.void-separator')!.getAttribute('data-orientation')).toBe('horizontal');
    expect(container.querySelector('article.void-prose')!.getAttribute('data-size')).toBe('lg');
    await expectNoAxeViolations(container);
  });
});
