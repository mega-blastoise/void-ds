import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx, flag } from '../../lib/cx';
import { ChevronDownIcon, SelectorIcon } from '../../icons';

export interface TableProps extends ComponentPropsWithRef<'table'> {
  /** Row density: sm (compact) · md · lg. */
  size?: 'sm' | 'md' | 'lg';
  /** plain: rules only · surface: a raised card with a ring. */
  variant?: 'plain' | 'surface';
  /** Zebra rows. */
  striped?: boolean;
  /** Rows fill on hover: use when rows are clickable. */
  interactive?: boolean;
  /** Props for the scroll wrapper (it scrolls horizontally when the table is wider than its box). */
  wrapperProps?: ComponentPropsWithRef<'div'>;
}

/** A native <table> in a horizontal scroll wrapper. Compose with TableHeader/TableBody/TableRow/TableHead/TableCell. */
export function Table({ size, variant, striped, interactive, wrapperProps, className, ...props }: TableProps) {
  return (
    <div {...wrapperProps} className={cx('void-table-wrap', wrapperProps?.className)} data-variant={variant === 'plain' ? undefined : variant}>
      <table
        className={cx('void-table', className)}
        data-size={size === 'md' ? undefined : size}
        data-striped={flag(striped)}
        data-interactive={flag(interactive)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentPropsWithRef<'thead'>) {
  return <thead className={cx('void-table__header', className)} {...props} />;
}
export function TableBody({ className, ...props }: ComponentPropsWithRef<'tbody'>) {
  return <tbody className={cx('void-table__body', className)} {...props} />;
}
export function TableFooter({ className, ...props }: ComponentPropsWithRef<'tfoot'>) {
  return <tfoot className={cx('void-table__footer', className)} {...props} />;
}
export function TableCaption({ className, ...props }: ComponentPropsWithRef<'caption'>) {
  return <caption className={cx('void-table__caption', className)} {...props} />;
}

export interface TableRowProps extends ComponentPropsWithRef<'tr'> {
  /** Selected row (data-state="selected"); pair with a row Checkbox and aria-selected in grids. */
  selected?: boolean;
}
export function TableRow({ selected, className, ...props }: TableRowProps) {
  return <tr className={cx('void-table__row', className)} data-state={selected ? 'selected' : undefined} {...props} />;
}

type Align = 'start' | 'center' | 'end';

export interface TableHeadProps extends Omit<ComponentPropsWithRef<'th'>, 'align'> {
  /** end for numbers, so they line up with their column. */
  align?: Align;
  /** Current sort of this column. Sets aria-sort; with onSort, the header becomes a sort button. */
  sort?: 'ascending' | 'descending' | 'none';
  /** Called when the header's sort button is pressed. */
  onSort?: () => void;
}
export function TableHead({ align, sort, onSort, scope = 'col', className, children, ...props }: TableHeadProps) {
  return (
    <th
      className={cx('void-table__head', className)}
      scope={scope}
      data-align={align === 'start' ? undefined : align}
      aria-sort={sort && sort !== 'none' ? sort : undefined}
      {...props}
    >
      {onSort ? (
        <button type="button" className="void-table__sort" onClick={onSort}>
          {children}
          {sort && sort !== 'none' ? <ChevronDownIcon /> : <SelectorIcon />}
        </button>
      ) : children}
    </th>
  );
}

export interface TableCellProps extends Omit<ComponentPropsWithRef<'td'>, 'align'> {
  align?: Align;
  /** Stronger text: the row's name or key column. */
  emphasis?: boolean;
}
export function TableCell({ align, emphasis, className, ...props }: TableCellProps) {
  return <td className={cx('void-table__cell', className)} data-align={align === 'start' ? undefined : align} data-emphasis={flag(emphasis)} {...props} />;
}

export interface TableEmptyProps extends ComponentPropsWithRef<'td'> {
  /** Columns to span (the table's column count). */
  colSpan: number;
  children: ReactNode;
}
/** A full-width row for "no results" or loading, inside TableBody. */
export function TableEmpty({ colSpan, className, ...props }: TableEmptyProps) {
  return <tr className="void-table__row"><td colSpan={colSpan} className={cx('void-table__empty', className)} {...props} /></tr>;
}
