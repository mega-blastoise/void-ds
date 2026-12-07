// The browser runtime void_preview pages load (bundled at build time into
// dist/preview/runtime.js): React, ReactDOM, @void-ds/react and the
// @void-ds/prev fragment pack (prev compositions), plus the
// @void-ds/elements custom elements for HTML previews. Agent code imports
// these through tiny shim modules (see build.ts) mapped by an import map.
import * as VoidPrev from '@void-ds/prev';
import * as Void from '@void-ds/react';
import '@void-ds/elements';
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as JSXRuntime from 'react/jsx-runtime';

(globalThis as Record<string, unknown>)['__voidPreview'] = {
  react: React,
  'react/jsx-runtime': JSXRuntime,
  'react-dom': ReactDOM,
  'react-dom/client': ReactDOMClient,
  '@void-ds/react': Void,
  '@void-ds/prev': VoidPrev,
};
