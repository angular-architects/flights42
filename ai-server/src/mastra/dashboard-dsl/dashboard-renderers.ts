import type { A2uiComponent } from '../a2ui/simple-macros/macro.js';
import type {
  BoardingPassesNode,
  BookedFlightsListNode,
  DashboardNode,
  DelayedFlightsTableNode,
  DelayShareChartNode,
  DelaysPerDayChartNode,
  FlightSearchNode,
  FlightsTableNode,
  WeatherListNode,
} from './dashboard-spec.js';

export function buildDashboard(node: DashboardNode): A2uiComponent[] {
  return [{ id: node.id, component: 'Column', children: node.children }];
}

export function buildFlightsTable(
  node: FlightsTableNode | DelayedFlightsTableNode,
  onlyDelayed: boolean,
): A2uiComponent[] {
  const id = node.id;
  const bodyId = `${id}_body`;
  const titleId = `${id}_title`;
  const hdrId = `${id}_hdr`;
  const listId = `${id}_list`;
  const rowId = `${id}_row`;
  const emptyId = `${id}_empty`;
  const headerCellIds = ['c0', 'c1', 'c2', 'c3'].map((c) => `${hdrId}_${c}`);
  const rowCellIds = ['c0', 'c1', 'c2', 'c3'].map((c) => `${rowId}_${c}`);
  const title = onlyDelayed
    ? `## Delayed flights ${node.from} → ${node.to}`
    : `## Flights ${node.from} → ${node.to}`;
  const lastColumnHeader = onlyDelayed ? 'Delay (min)' : 'Status';

  return [
    { id, component: 'Card', child: bodyId },
    {
      id: bodyId,
      component: 'Column',
      children: [titleId, hdrId, listId, emptyId],
    },
    { id: titleId, component: 'Text', text: title },
    { id: hdrId, component: 'Row', align: 'stretch', children: headerCellIds },
    headerText(headerCellIds[0], 'Flight'),
    headerText(headerCellIds[1], 'Date'),
    headerText(headerCellIds[2], 'Time'),
    headerText(headerCellIds[3], lastColumnHeader),
    {
      id: listId,
      component: 'Column',
      children: { componentId: rowId, path: `/${id}/flights` },
    },
    { id: rowId, component: 'Row', align: 'stretch', children: rowCellIds },
    cellText(rowCellIds[0], 'number'),
    cellText(rowCellIds[1], 'date'),
    cellText(rowCellIds[2], 'time'),
    cellText(rowCellIds[3], 'status'),
    {
      id: emptyId,
      component: 'Text',
      text: { '@path': `/${id}/emptyMessage` },
      variant: 'body',
    },
  ];
}

export function buildDelayShareChart(
  node: DelayShareChartNode,
): A2uiComponent[] {
  const title = `## Delay share ${node.from} → ${node.to}`;
  return chartTile(node.id, title);
}

export function buildDelaysPerDayChart(
  node: DelaysPerDayChartNode,
): A2uiComponent[] {
  const title = `## Delays per day ${node.from} → ${node.to}`;
  return chartTile(node.id, title);
}

export function buildBoardingPasses(node: BoardingPassesNode): A2uiComponent[] {
  const ticketId = `${node.id}_ticket`;
  return [
    {
      id: node.id,
      component: 'Column',
      children: { componentId: ticketId, path: `/${node.id}/tickets` },
    },
    { id: ticketId, component: 'TicketWidget', ticket: { '@path': '' } },
  ];
}

export function buildBookedFlightsList(
  node: BookedFlightsListNode,
): A2uiComponent[] {
  const id = node.id;
  const bodyId = `${id}_body`;
  const titleId = `${id}_title`;
  const listId = `${id}_list`;
  const rowId = `${id}_row`;
  const colId = `${rowId}_col`;
  const routeId = `${rowId}_route`;
  const metaId = `${rowId}_meta`;
  const btnId = `${rowId}_btn`;
  const btnLabelId = `${btnId}_label`;
  const emptyId = `${id}_empty`;
  const showCheckIn = node.showCheckInButton ?? true;

  const components: A2uiComponent[] = [
    { id, component: 'Card', child: bodyId },
    {
      id: bodyId,
      component: 'Column',
      children: [titleId, listId, emptyId],
    },
    {
      id: titleId,
      component: 'Text',
      text: '## My booked flights',
    },
    {
      id: listId,
      component: 'Column',
      children: { componentId: rowId, path: `/${id}/flights` },
    },
    { id: rowId, component: 'Row', align: 'start', children: [colId] },
    {
      id: colId,
      component: 'Column',
      weight: 3,
      children: showCheckIn ? [routeId, metaId, btnId] : [routeId, metaId],
    },
    { id: routeId, component: 'Text', text: { '@path': 'route' } },
    {
      id: metaId,
      component: 'Text',
      text: { '@path': 'meta' },
      variant: 'body',
    },
    {
      id: emptyId,
      component: 'Text',
      text: { '@path': `/${id}/emptyMessage` },
      variant: 'body',
    },
  ];

  if (showCheckIn) {
    components.push(
      {
        id: btnId,
        component: 'Button',
        child: btnLabelId,
        action: {
          functionCall: {
            '@call': 'checkIn',
            args: { flightId: { '@path': 'id' } },
          },
        },
      },
      { id: btnLabelId, component: 'Text', text: 'Check in' },
    );
  }

  return components;
}

export function buildFlightSearch(node: FlightSearchNode): A2uiComponent[] {
  const id = node.id;
  const bodyId = `${id}_body`;
  const titleId = `${id}_title`;
  const fromId = `${id}_from`;
  const toId = `${id}_to`;
  const btnId = `${id}_btn`;
  const btnLabelId = `${btnId}_label`;
  const fromPath = `/${id}/search/from`;
  const toPath = `/${id}/search/to`;

  return [
    { id, component: 'Card', child: bodyId },
    {
      id: bodyId,
      component: 'Column',
      children: [titleId, fromId, toId, btnId],
    },
    { id: titleId, component: 'Text', text: '## Find a flight' },
    {
      id: fromId,
      component: 'TextField',
      label: 'From',
      value: { '@path': fromPath },
    },
    {
      id: toId,
      component: 'TextField',
      label: 'To',
      value: { '@path': toPath },
    },
    {
      id: btnId,
      component: 'Button',
      child: btnLabelId,
      action: {
        event: {
          name: 'dashboardFlightSearch',
          userMessage: 'Search flights',
          context: {
            from: { '@path': fromPath },
            to: { '@path': toPath },
          },
        },
      },
    },
    { id: btnLabelId, component: 'Text', text: 'Search' },
  ];
}

export function buildImageRowList(id: string): A2uiComponent[] {
  const bodyId = `${id}_body`;
  const titleId = `${id}_title`;
  const listId = `${id}_list`;
  const rowId = `${id}_row`;
  const imgId = `${rowId}_img`;
  const colId = `${rowId}_col`;
  const itemTitleId = `${rowId}_title`;
  const subId = `${rowId}_sub`;

  return [
    { id, component: 'Card', child: bodyId },
    { id: bodyId, component: 'Column', children: [titleId, listId] },
    {
      id: titleId,
      component: 'Text',
      text: { '@path': `/${id}/title` },
    },
    {
      id: listId,
      component: 'Column',
      children: { componentId: rowId, path: `/${id}/items` },
    },
    { id: rowId, component: 'Row', align: 'start', children: [imgId, colId] },
    { id: imgId, component: 'Image', url: { '@path': 'image' }, weight: 1 },
    {
      id: colId,
      component: 'Column',
      weight: 3,
      children: [itemTitleId, subId],
    },
    {
      id: itemTitleId,
      component: 'Text',
      text: { '@path': 'title' },
    },
    {
      id: subId,
      component: 'Text',
      text: { '@path': 'subtitle' },
      variant: 'body',
    },
  ];
}

export function buildWeatherList(node: WeatherListNode): A2uiComponent[] {
  const id = node.id;
  const bodyId = `${id}_body`;
  const titleId = `${id}_title`;
  const listId = `${id}_list`;
  const lineId = `${id}_line`;
  const emptyId = `${id}_empty`;

  return [
    { id, component: 'Card', child: bodyId },
    {
      id: bodyId,
      component: 'Column',
      children: [titleId, listId, emptyId],
    },
    {
      id: titleId,
      component: 'Text',
      text: '## Weather at your destinations',
    },
    {
      id: listId,
      component: 'Column',
      children: { componentId: lineId, path: `/${id}/items` },
    },
    {
      id: lineId,
      component: 'Text',
      text: { '@path': 'text' },
      variant: 'body',
    },
    {
      id: emptyId,
      component: 'Text',
      text: { '@path': `/${id}/emptyMessage` },
      variant: 'body',
    },
  ];
}

function chartTile(id: string, title: string): A2uiComponent[] {
  const bodyId = `${id}_body`;
  const titleId = `${id}_title`;
  const imgId = `${id}_img`;
  return [
    { id, component: 'Card', child: bodyId },
    { id: bodyId, component: 'Column', children: [titleId, imgId] },
    { id: titleId, component: 'Text', text: title },
    { id: imgId, component: 'Image', url: { '@path': `/${id}/chart` } },
  ];
}

function cellText(id: string, path: string): A2uiComponent {
  return {
    id,
    component: 'Text',
    text: { '@path': path },
    weight: 1,
  };
}

function headerText(id: string, label: string): A2uiComponent {
  return {
    id,
    component: 'Text',
    text: `**${label}**`,
    weight: 1,
  };
}
