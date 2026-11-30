import { z } from 'zod';
import { findDisallowedPublicIPs, ModuleSlugSchema } from './lesson';

export const CheatSheetCommandSchema = z.object({
  cmd: z.string().min(1),
  explain: z.string().min(1),
  output: z.string().optional(),
  defenderSees: z.string().optional(),
});

export const CheatSheetGroupSchema = z.object({
  name: z.string().min(1),
  commands: z.array(CheatSheetCommandSchema).min(1),
});

export const CheatSheetSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-]+$/, 'Cheat sheet id must be kebab-case'),
    title: z.string().min(1),
    module: ModuleSlugSchema.optional(),
    tags: z.array(z.string().min(1)).min(1),
    summary: z.string().min(1),
    whenToUse: z.string().optional(),
    labWarning: z.string().min(1),
    groups: z.array(CheatSheetGroupSchema).min(1),
    commonMistakes: z.array(z.string().min(1)).default([]),
    defence: z.array(z.string().min(1)).min(1),
    relatedLessons: z.array(z.string().min(1)).default([]),
    sources: z.array(z.string().url()).min(1),
    lastReviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  })
  .superRefine((sheet, ctx) => {
    const serialized = JSON.stringify({
      summary: sheet.summary,
      whenToUse: sheet.whenToUse,
      groups: sheet.groups,
      defence: sheet.defence,
    });
    const badIps = findDisallowedPublicIPs(serialized);
    if (badIps.length > 0) {
      ctx.addIssue({
        code: 'custom',
        message: `Safety rule: disallowed non-lab IPv4 addresses detected in cheat sheet "${sheet.id}" (${badIps.join(', ')}).`,
        path: ['groups'],
      });
    }
  });

export type CheatSheetCommand = z.infer<typeof CheatSheetCommandSchema>;
export type CheatSheetGroup = z.infer<typeof CheatSheetGroupSchema>;
export type CheatSheet = z.infer<typeof CheatSheetSchema>;
