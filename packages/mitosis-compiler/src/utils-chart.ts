import * as a11y from './core-a11y.js';
import * as url from './core-url.js';
import * as floating from './core-floating.js';
import * as floatingDom from './core-floating-dom.js';
import * as modal from './core-modal.js';
import * as collection from './core-collection.js';
import * as overlay from './core-overlay.js';
import * as tooltip from './core-tooltip.js';
import * as toaster from './core-toaster.js';
import * as date from './core-date.js';
import * as form from './core-form.js';
import * as file from './core-file.js';
import * as table from './core-table.js';
import * as chart from './core-chart.js';
import * as virtual from './core-virtual.js';
import * as chartSeries from './core-chart-series.js';
import * as chartTable from './core-chart-table.js';
import * as icons from './core-icons.js';
import * as views from './core-views.js';
import * as viewsDate from './core-views-date.js';
import * as viewsTime from './core-views-time.js';
import * as viewsNav from './core-views-nav.js';
import * as viewsData from './core-views-data.js';
import * as controller from './core-controller.js';
import * as controllerChoice from './core-controller-choice.js';
import * as controllerFile from './core-controller-file.js';
import * as controllerDate from './core-controller-date.js';
import * as controllerTime from './core-controller-time.js';
import * as controllerToast from './core-controller-toast.js';

export * from './core-chart.js';
export * from './core-chart-series.js';

const merged = {
  ...a11y,
  ...url,
  ...floating,
  ...floatingDom,
  ...modal,
  ...collection,
  ...overlay,
  ...tooltip,
  ...toaster,
  ...date,
  ...form,
  ...file,
  ...table,
  ...chart,
  ...virtual,
  ...chartSeries,
  ...chartTable,
  ...icons,
  ...views,
  ...viewsDate,
  ...viewsTime,
  ...viewsNav,
  ...viewsData,
  ...controller,
  ...controllerChoice,
  ...controllerFile,
  ...controllerDate,
  ...controllerTime,
  ...controllerToast,
};

export const utilsModule = {
  ...merged,
  default: Object.assign(a11y.cn, merged),
  __esModule: true,
};
