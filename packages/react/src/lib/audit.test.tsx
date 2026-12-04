import { describe, expect, test } from 'bun:test';
import { render, waitFor } from '@testing-library/react';
import { Button, Dialog, DialogContent, DialogTitle, IconButton, TrashIcon } from '../index';
import { auditDocument, VoidAudit, type AuditFinding } from './audit';

const rules = () => auditDocument().map((f) => f.rule).sort();

describe('VoidAudit', () => {
  test('a clean view has no findings', () => {
    render(<main><Button>Publish</Button><Button variant="secondary">Save draft</Button><IconButton aria-label="Delete"><TrashIcon /></IconButton></main>);
    expect(rules()).toEqual([]);
  });
  test('two solid buttons in one landmark → PRIMARY_ONCE; separate landmarks are fine', () => {
    render(<><main><Button>Save</Button><Button>Publish</Button></main><form><Button>Send</Button></form></>);
    expect(rules()).toEqual(['PRIMARY_ONCE']);
  });
  test('inline colour literal → NO_RAW_COLOR (but var() roles are fine)', () => {
    render(<main><p style={{ color: '#ff0000' }}>x</p><p style={{ color: 'var(--void-sys-color-text)' }}>y</p></main>);
    expect(rules()).toEqual(['NO_RAW_COLOR']);
  });
  test('unnamed button → ICON_BUTTON_LABEL', () => {
    // what an untyped JS caller of <IconButton> without aria-label renders
    render(<main><button type="button" className="void-button" data-icon-only=""><TrashIcon /></button></main>);
    expect(rules()).toEqual(['ICON_BUTTON_LABEL']);
  });
  test('open dialog without a title → DIALOG_HAS_TITLE; with one it is named', async () => {
    const { unmount } = render(<Dialog open><DialogContent aria-describedby={undefined}><p>Saved</p></DialogContent></Dialog>);
    expect(rules()).toContain('DIALOG_HAS_TITLE');
    unmount();
    render(<Dialog open><DialogContent aria-describedby={undefined}><DialogTitle>Saved</DialogTitle></DialogContent></Dialog>);
    expect(rules()).not.toContain('DIALOG_HAS_TITLE');
  });
  test('<VoidAudit> reports each finding once, and nothing when disabled', async () => {
    const seen: AuditFinding[] = [];
    const { rerender } = render(<main><Button>A</Button><Button>B</Button><VoidAudit onFinding={(f) => seen.push(f)} /></main>);
    await waitFor(() => expect(seen.map((f) => f.rule)).toEqual(['PRIMARY_ONCE']));
    rerender(<main><Button>A</Button><Button>B</Button><VoidAudit onFinding={(f) => seen.push(f)} /></main>);
    expect(seen).toHaveLength(1);
    const off: AuditFinding[] = [];
    render(<VoidAudit enabled={false} onFinding={(f) => off.push(f)} />);
    expect(off).toEqual([]);
  });
});
