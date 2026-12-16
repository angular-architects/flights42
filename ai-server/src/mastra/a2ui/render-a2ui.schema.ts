import { z } from 'zod';

export const renderA2uiInputSchema = z.object({
  express: z
    .string()
    .describe('Complete A2UI Express program that creates one surface.'),
});
export type RenderA2uiInput = z.infer<typeof renderA2uiInputSchema>;
