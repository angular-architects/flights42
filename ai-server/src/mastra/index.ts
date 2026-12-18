import { Mastra } from '@mastra/core/mastra';
import { registerApiRoute } from '@mastra/core/server';
import { LibSQLStore } from '@mastra/libsql';
import { PinoLogger } from '@mastra/loggers';
import { Observability, SensitiveDataFilter } from '@mastra/observability';

import { ticketingAgent } from './agents/ticketing-agent.js';
import {
  bookFlightHandler,
  cancelFlightHandler,
  listBookingsHandler,
} from './routes/bookings-route.js';
import { getInfoHandler } from './routes/info-route.js';
import { simpleAgUiRouteHandler } from './routes/simple-ag-ui-route.js';
import { answerScorer } from './scorers/answer-scorer.js';
import { SpansOnlyExporter } from './spans-only-exporter.js';

export const mastra = new Mastra({
  agents: {
    ticketingAgent,
  },
  scorers: { answerScorer },
  storage: new LibSQLStore({
    id: 'flights42-storage',
    url: 'file:./flights42.db',
  }),
  backgroundTasks: { enabled: true },
  logger: new PinoLogger({
    name: 'Flights42',
    level: 'info',
  }),
  // Persists agent/tool/workflow spans into the LibSQL store so Mastra
  // Studio's Observability tab can show traces. `realtime` flushes each
  // event immediately — recommended for local dev with LibSQL per
  // https://mastra.ai/reference/storage/libsql#observability.
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'flights42',
        exporters: [new SpansOnlyExporter({ strategy: 'realtime' })],
        logging: { enabled: false },
        spanOutputProcessors: [new SensitiveDataFilter()],
      },
    },
  }),
  server: {
    port: 3001,
    host: 'localhost',
    cors: {
      origin: '*',
      allowHeaders: ['Content-Type', 'Authorization'],
      allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    },
    apiRoutes: [
      registerApiRoute('/info', {
        method: 'GET',
        handler: getInfoHandler,
      }),
      registerApiRoute('/ag-ui/ticketingAgent', {
        method: 'POST',
        handler: simpleAgUiRouteHandler,
      }),
      registerApiRoute('/bookings', {
        method: 'GET',
        handler: listBookingsHandler,
      }),
      registerApiRoute('/bookings/:flightId', {
        method: 'POST',
        handler: bookFlightHandler,
      }),
      registerApiRoute('/bookings/:flightId', {
        method: 'DELETE',
        handler: cancelFlightHandler,
      }),
    ],
  },
});
