// Page chrome, built from @void-ds/react. Everything here is static HTML except
// the [data-island] nodes, which client.tsx brings to life.

import {
  ArrowLeftIcon, ArrowRightIcon, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button,
  Card, CardDescription, Container, Eyebrow, Heading, Nav, NavHeading, NavLink, Prose, Stack, Text,
} from '@void-ds/react';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import type { Page, Site } from './content';
import { ThemeControls } from './islands';
import { componentHref, ruleHref } from './xref';
import { inline } from './inline';
import { Alert, Code } from '@void-ds/react';

export interface Assets { css: string[]; js: string; themeScript: string }

function Wordmark() {
  return (
    <a href="/" className="docs-wordmark" aria-label="Void DS home">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--void-sys-color-accent)" strokeWidth="2.5" />
        <circle cx="12" cy="12" r="3.5" fill="var(--void-sys-color-secondary)" />
      </svg>
      <span>Void DS</span>
    </a>
  );
}

function SideNav({ site, current }: { site: Site; current: Page }) {
  return (
    <Nav orientation="vertical" aria-label="Documentation" className="docs-sidenav">
      {site.sections.map((s) => (
        <div key={s.id} className="docs-sidenav__group">
          <NavHeading>{s.title}</NavHeading>
          {s.pages.map((p) => (
            <NavLink key={p.url} href={p.url} active={p.url === current.url}>
              {p.title}
              {p.status && p.status !== 'stable' && <Badge size="sm" variant="soft" tone="warning">{p.status}</Badge>}
            </NavLink>
          ))}
        </div>
      ))}
    </Nav>
  );
}

function Toc({ page }: { page: Page }) {
  const items = page.headings.filter((h) => h.level === 2);
  if (items.length < 2) return null;
  return (
    <aside className="docs-toc">
      <Nav orientation="vertical" aria-label="On this page">
        <NavHeading>On this page</NavHeading>
        {items.map((h) => <NavLink key={h.id} href={`#${h.id}`}>{h.text}</NavLink>)}
      </Nav>
    </aside>
  );
}

/** Pattern / decision facts under the page head, from @void-ds/knowledge. */
function KnowledgeFacts({ page }: { page: Page }) {
  const link = (name: string) => {
    const href = componentHref(name);
    return href ? <a key={name} href={href}><Code>{name}</Code></a> : <Code key={name}>{name}</Code>;
  };
  const rules = (ids: string[]) => ids.map((id) => <a key={id} href={ruleHref(id)}><Badge variant="outline" size="sm">{id}</Badge></a>);
  if (page.pattern) {
    const p = page.pattern;
    return (
      <div className="docs-facts">
        <p className="docs-api__facts"><span className="docs-rule__label">Components</span>{p.components.map(link)}</p>
        {p.rules.length > 0 && <p className="docs-api__facts"><span className="docs-rule__label">Rules</span>{rules(p.rules)}</p>}
        {p.gaps.length > 0 && <Alert tone="warning" variant="outline" title="Known gaps in Void DS">{inline(p.gaps.join(' '))}</Alert>}
      </div>
    );
  }
  if (page.decision?.rules.length) {
    return <div className="docs-facts"><p className="docs-api__facts"><span className="docs-rule__label">Rules</span>{rules(page.decision.rules)}</p></div>;
  }
  return null;
}

function PrevNext({ site, page }: { site: Site; page: Page }) {
  const flat = site.sections.flatMap((s) => s.pages);
  const i = flat.findIndex((p) => p.url === page.url);
  const prev = flat[i - 1], next = flat[i + 1];
  if (!prev && !next) return null;
  return (
    <nav className="docs-prevnext" aria-label="Pagination">
      {prev ? (
        <Card interactive variant="outline" size="sm" asChild>
          <a href={prev.url} rel="prev"><CardDescription><ArrowLeftIcon /> Previous</CardDescription><strong>{prev.title}</strong></a>
        </Card>
      ) : <span />}
      {next && (
        <Card interactive variant="outline" size="sm" asChild>
          <a href={next.url} rel="next" data-align="end"><CardDescription>Next <ArrowRightIcon /></CardDescription><strong>{next.title}</strong></a>
        </Card>
      )}
    </nav>
  );
}

function Header({ site, page }: { site: Site; page: Page }) {
  const first = (id: string) => site.sections.find((s) => s.id === id)?.pages[0]?.url ?? '/';
  return (
    <header className="docs-header">
      <Container size="full" className="docs-header__inner">
        <Wordmark />
        <Nav aria-label="Primary" className="docs-header__nav">
          {site.sections.map((s) => (
            <NavLink key={s.id} href={first(s.id)} active={page.section === s.id}>{s.title}</NavLink>
          ))}
        </Nav>
        <div data-island="theme" dangerouslySetInnerHTML={{ __html: renderToString(<ThemeControls />, { identifierPrefix: 'theme-' }) }} />
      </Container>
    </header>
  );
}

function Shell({ site, page, assets, children }: { site: Site; page: Page; assets: Assets; children: ReactNode }) {
  const title = page.layout === 'home' ? `Void DS: ${page.title}` : `${page.title} · Void DS`;
  return (
    <html lang="en" data-void-brand="signal">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        {page.description && <meta name="description" content={page.description} />}
        <script dangerouslySetInnerHTML={{ __html: assets.themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" />
        {assets.css.map((href) => <link key={href} rel="stylesheet" href={href} />)}
        <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="docs-body">
        <a href="#main" className="docs-skip">Skip to content</a>
        <Header site={site} page={page} />
        {children}
        <footer className="docs-footer">
          <Container size="full">
            <Text size="sm" tone="muted">Void DS · built with @void-ds/react, rendered from Markdown by Bun.</Text>
          </Container>
        </footer>
        <script type="module" src={assets.js} />
      </body>
    </html>
  );
}

export function DocPage({ site, page, assets, body }: { site: Site; page: Page; assets: Assets; body: ReactNode }) {
  const section = site.sections.find((s) => s.id === page.section);
  return (
    <Shell site={site} page={page} assets={assets}>
      <div className="docs-layout">
        <aside className="docs-sidebar"><SideNav site={site} current={page} /></aside>
        <details className="docs-mobilenav">
          <summary>Menu</summary>
          <SideNav site={site} current={page} />
        </details>
        <main id="main" className="docs-main">
          <article className="docs-article">
            {section && (
              <Breadcrumb size="sm" className="docs-crumbs">
                <BreadcrumbItem><BreadcrumbLink href={section.pages[0]!.url}>{section.title}</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbItem><BreadcrumbPage>{page.title}</BreadcrumbPage></BreadcrumbItem>
              </Breadcrumb>
            )}
            <header className="docs-pagehead">
              {page.eyebrow && <Eyebrow>{page.eyebrow}</Eyebrow>}
              <Heading level={1}>{page.title}</Heading>
              {page.description && <Text size="lg" tone="muted">{page.description}</Text>}
              <KnowledgeFacts page={page} />
            </header>
            <Prose className="docs-prose">{body}</Prose>
            <PrevNext site={site} page={page} />
          </article>
          <Toc page={page} />
        </main>
      </div>
    </Shell>
  );
}

export function HomePage({ site, page, assets, body, hero }: { site: Site; page: Page; assets: Assets; body: ReactNode; hero: ReactNode }) {
  const m = page.meta;
  const cta = (v?: string) => (v ? (v.split('|') as [string, string]) : null);
  const primary = cta(m.primary), secondary = cta(m.secondary);
  return (
    <Shell site={site} page={page} assets={assets}>
      <main id="main" className="docs-home">
        <section className="docs-hero">
          <Container size="lg">
            <Stack gap={4} className="docs-hero__copy">
              {page.eyebrow && <Eyebrow>{page.eyebrow}</Eyebrow>}
              <Heading level={1} size={1} className="docs-hero__title">{page.title}</Heading>
              {page.description && <Text size="lg" tone="muted" className="docs-hero__lede">{page.description}</Text>}
              <Stack direction="row" gap={3}>
                {primary && <Button asChild size="lg"><a href={primary[1]}>{primary[0]}<ArrowRightIcon /></a></Button>}
                {secondary && <Button asChild size="lg" variant="secondary"><a href={secondary[1]}>{secondary[0]}</a></Button>}
              </Stack>
            </Stack>
            {hero}
          </Container>
        </section>
        <Container size="lg">
          <Prose className="docs-prose docs-home__body">{body}</Prose>
        </Container>
      </main>
    </Shell>
  );
}
