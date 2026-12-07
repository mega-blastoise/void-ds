import type { VoidFragment } from '../define';
import { activityFeed } from './activity-feed';
import { alertBanner } from './alert-banner';
import { article } from './article';
import { dataTable } from './data-table';
import { detailCard } from './detail-card';
import { emptyState } from './empty-state';
import { list } from './list';
import { recordForm } from './record-form';
import { statGroup } from './stat-group';
import { tabsPanel } from './tabs-panel';

export { activityFeed, alertBanner, article, dataTable, detailCard, emptyState, list, recordForm, statGroup, tabsPanel };

/** The Void fragment pack, in catalog order. */
export const VOID_FRAGMENTS: readonly VoidFragment[] = [dataTable, statGroup, detailCard, recordForm, list, activityFeed, alertBanner, emptyState, tabsPanel, article];
