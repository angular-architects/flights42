import {
  createFunctionImplementation,
  type FunctionImplementation,
} from '@a2ui/web_core';
import { z } from 'zod/v3';

import { binding } from './utils';

const formatIdSchema = z
  .object({
    value: binding(z.number()),
  })
  .strict();

export const formatIdImplementation = createFunctionImplementation(
  {
    name: 'formatId',
    returnType: 'string',
    schema: formatIdSchema as unknown as FunctionImplementation['schema'],
  },
  ({ value }) => {
    const normalizedValue = Math.max(0, Math.trunc(value));

    return `P-${String(normalizedValue).padStart(4, '0')}`;
  },
);
