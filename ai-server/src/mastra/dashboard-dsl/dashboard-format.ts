import { ExpressFormat } from '@a2ui/agent';
import { Catalog } from '@a2ui/web_core/catalog';

import { toMacroCatalog } from '../a2ui/simple-macros/macro.js';
import { dashboardMacros } from './dashboard-macros.js';

const DASHBOARD_CATALOG_ID =
  'https://example.com/catalogs/flights42-dashboard-macros';

const dashboardCatalog = Catalog.fromJson(
  toMacroCatalog(dashboardMacros, DASHBOARD_CATALOG_ID),
);

export const dashboardFormat = new ExpressFormat([dashboardCatalog], {
  version: '1.0',
});
