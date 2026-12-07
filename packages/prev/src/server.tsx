// @void-ds/prev/server: server-side helpers (Node or Bun). Kept out of the main
// entry so browser bundles of the fragment pack don't pull in react-dom/server.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';
import { VoidFrame, type VoidFrameProps } from './frame';

const require = createRequire(import.meta.url);

/** @void-ds/css plus the frame layout CSS, as one string (for voidFragments({ css }) or a <style>). */
export function voidCss(): string {
  return `${readFileSync(require.resolve('@void-ds/css'), 'utf8')}\n${readFileSync(new URL('./frame.css', import.meta.url), 'utf8')}`;
}

export interface RenderVoidFrameOptions extends Pick<VoidFrameProps, 'brand' | 'mode'> {
  title?: string;
  /** Stylesheet URLs to link. Default: inline voidCss() (no extra routes needed). */
  stylesheets?: string[];
  /** Load prev's client runtime and the frame's glue script (live updates, interactions). Default true. */
  prevClient?: boolean;
}

/**
 * A complete Void-styled frame document, as a stream: the replacement for
 * prev's renderFrame when you assemble a server from @bundt/prev/server
 * building blocks. Theme attributes go on <html>, so the page, the frame and
 * every portal share one theme.
 */
export async function renderVoidFrame(frame: VoidFrameProps['frame'], fragments: VoidFrameProps['fragments'], data: VoidFrameProps['data'], options: RenderVoidFrameOptions = {}): Promise<ReadableStream> {
  const { brand = 'signal', mode, title = 'Frame', stylesheets, prevClient = true } = options;
  const doc: ReactNode = (
    <html lang="en" data-void-brand={brand} data-void-mode={mode}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        {stylesheets ? stylesheets.map((href) => <link key={href} rel="stylesheet" href={href} />) : <style dangerouslySetInnerHTML={{ __html: voidCss() }} />}
      </head>
      <body>
        <div id="prev-root">
          <VoidFrame frame={frame} fragments={fragments} data={data} />
        </div>
        {prevClient ? <script type="module" src="/prev/client.js" /> : null}
        {prevClient ? <script type="module" src={`/prev/frame/${frame.id}/glue.js`} /> : null}
      </body>
    </html>
  );
  return renderToReadableStream(doc, prevClient ? { bootstrapScriptContent: `window.__PREV_FRAME_ID__=${JSON.stringify(frame.id)};` } : {});
}
