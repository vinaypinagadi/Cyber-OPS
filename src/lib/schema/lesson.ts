import { z } from 'zod';

export const ModuleSlugSchema = z.enum([
  'linux',
  'networking',
  'security-foundations',
  'network-identity',
  'tools',
  'web-security',
  'cloud-security',
  'soc',
  'incident-response',
  'devsecops',
  'ai-security',
  'cryptography',
  'steganography',
  'grc',
]);

export const SceneTypeSchema = z.enum(['concept', 'attack', 'defence', 'detect', 'recap']);

export const NodeKindSchema = z.enum([
  'user',
  'laptop',
  'server',
  'firewall',
  'router',
  'switch',
  'database',
  'siem',
  'attacker',
  'cloud',
  'access-point',
]);

export const NodeToneSchema = z.enum(['beige', 'green', 'pink', 'blue', 'threat', 'teal']);
export const PillToneSchema = z.enum([
  'beige',
  'green',
  'pink',
  'blue',
  'threat',
  'teal',
  'neutral',
]);
export const ViewFilterSchema = z.enum(['both', 'attacker', 'defender']);
export const LanguageCodeSchema = z.enum(['en', 'te', 'hi']);

export const LocalizedTextSchema = z.union([
  z.string().min(1),
  z.object({
    en: z.string().min(1),
    te: z.string().min(1).optional(),
    hi: z.string().min(1).optional(),
  }),
]);

export const MetricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  accent: z.enum(['default', 'alert', 'success']).optional(),
});

export const ZoneSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  tone: NodeToneSchema.optional(),
});

export const SceneNodeSchema = z.object({
  id: z.string().min(1),
  kind: NodeKindSchema,
  label: z.string().min(1),
  sub: z.string().default(''),
  x: z.number(),
  y: z.number(),
  tone: NodeToneSchema.optional(),
  hiddenInitially: z.boolean().optional(),
  progress: z
    .object({
      label: z.string().min(1),
      value: z.number().min(0),
      max: z.number().positive().optional(),
    })
    .optional(),
});

export const SceneEdgeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  dashed: z.boolean().optional(),
  label: z.string().optional(),
});

export const TimelineActionSchema = z.discriminatedUnion('action', [
  z.object({
    at: z.number().min(0),
    action: z.literal('flow'),
    from: z.string().min(1),
    to: z.string().min(1),
    pill: z.string().min(1),
    tone: PillToneSchema.optional(),
    duration: z.number().positive().optional(),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('highlight'),
    target: z.string().min(1),
    tone: NodeToneSchema.optional(),
    duration: z.number().positive().optional(),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('metric'),
    index: z.number().int().min(0).max(2),
    value: z.string().min(1),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('code'),
    header: z.string().optional(),
    text: z.string().min(1),
    anchor: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    tone: z.enum(['default', 'alert', 'defence']).optional(),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('show'),
    target: z.string().min(1),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('hide'),
    target: z.string().min(1),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('alert'),
    target: z.string().min(1),
    pill: z.string().optional(),
    message: z.string().optional(),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('block'),
    target: z.string().min(1),
    pill: z.string().optional(),
    view: ViewFilterSchema.optional(),
  }),
  z.object({
    at: z.number().min(0),
    action: z.literal('progress'),
    target: z.string().min(1),
    value: z.number().min(0),
    label: z.string().optional(),
    view: ViewFilterSchema.optional(),
  }),
]);

export const LogEntrySchema = z.object({
  at: z.number().min(0).optional(),
  timestamp: z.string().optional(),
  source: z.enum(['firewall', 'ids', 'web', 'siem', 'auth', 'dns', 'system']),
  severity: z.enum(['info', 'warn', 'alert', 'critical']).default('info'),
  message: z.string().min(1),
  view: ViewFilterSchema.optional(),
});

export const MitreTagSchema = z.object({
  tactic: z.string().min(1),
  techniqueId: z.string().min(1),
  techniqueName: z.string().min(1),
  url: z.string().url().optional(),
});

export const SceneDefenderOverrideSchema = z.object({
  metrics: z.array(MetricSchema).length(3).optional(),
  timeline: z.array(TimelineActionSchema).optional(),
  logs: z.array(LogEntrySchema).optional(),
  narration: LocalizedTextSchema.optional(),
});

export const SceneSchema = z.object({
  id: z.string().min(1).optional(),
  type: SceneTypeSchema,
  stageLabel: z.string().optional(),
  title: z.string().min(1),
  durationSec: z.number().min(3).optional(),
  metrics: z.array(MetricSchema).length(3),
  zones: z.array(ZoneSchema).optional(),
  nodes: z.array(SceneNodeSchema).min(1),
  edges: z.array(SceneEdgeSchema),
  timeline: z.array(TimelineActionSchema),
  logs: z.array(LogEntrySchema).optional(),
  defenderOverride: SceneDefenderOverrideSchema.optional(),
  mitre: z.array(MitreTagSchema).optional(),
  narration: LocalizedTextSchema,
});

export const QuizQuestionSchema = z
  .object({
    q: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(6),
    answer: z.number().int().min(0),
    why: z.string().min(1),
  })
  .refine((q) => q.answer < q.options.length, {
    message: 'Quiz answer index must point to a valid option',
    path: ['answer'],
  });

const IPV4_PATTERN = /\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g;

export function isAllowedLabOrDocIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true; // Not a valid IPv4 address literal
  }
  const [a, b, c] = parts;

  if (a === 10) return true; // RFC 1918 10.0.0.0/8
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC 1918 172.16.0.0/12
  if (a === 192 && b === 168) return true; // RFC 1918 192.168.0.0/16
  if (a === 127) return true; // Loopback
  if (a === 169 && b === 254) return true; // Link-local
  if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1 (RFC 5737)
  if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2 (RFC 5737)
  if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3 (RFC 5737)
  if (a === 0 || a === 255) return true; // Netmask / unspecified

  return false;
}

export function findDisallowedPublicIPs(text: string): string[] {
  const bad: string[] = [];
  for (const match of text.matchAll(IPV4_PATTERN)) {
    const candidate = match[0];
    if (!isAllowedLabOrDocIPv4(candidate)) {
      bad.push(candidate);
    }
  }
  return bad;
}

export function resolveLocalizedText(text: LocalizedText, lang: LanguageCode = 'en'): string {
  if (typeof text === 'string') return text;
  return text[lang] ?? text.en;
}

export const LessonSchema = z
  .object({
    id: z.string().min(1),
    route: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-/]+$/, 'Route must be lowercase URL path segments'),
    module: ModuleSlugSchema,
    submodule: z.string().optional(),
    title: z.string().min(1),
    description: z.string().min(1),
    level: z.enum(['beginner', 'intermediate', 'advanced']),
    scenario: z.string().min(1),
    estimatedMinutes: z.number().int().positive().optional(),
    authorisedNotice: z.boolean().optional(),
    supportsViewToggle: z.boolean().optional(),
    author: z.string().min(1),
    lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
    lastReviewed: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format')
      .optional(),
    mitre: z.array(MitreTagSchema).optional(),
    scenes: z.array(SceneSchema).min(1),
    quiz: z.array(QuizQuestionSchema).min(3).max(5),
    glossary: z.array(z.string().min(1)).default([]),
    references: z.array(z.string().url()).min(1),
    sources: z.array(z.string().url()).optional(),
  })
  .superRefine((lesson, ctx) => {
    // 1. Every offensive scene must be followed immediately by a detect or defence scene.
    lesson.scenes.forEach((scene, index) => {
      if (scene.type === 'attack') {
        const nextScene = lesson.scenes[index + 1];
        if (!nextScene || (nextScene.type !== 'detect' && nextScene.type !== 'defence')) {
          ctx.addIssue({
            code: 'custom',
            message: `Safety rule: attack scene "${scene.title}" (index ${index}) must be immediately followed by a detect or defence scene.`,
            path: ['scenes', index],
          });
        }
      }

      // 2. Validate edge & timeline node references exist in scene.nodes.
      const nodeIds = new Set(scene.nodes.map((n) => n.id));
      scene.edges.forEach((edge, edgeIdx) => {
        if (!nodeIds.has(edge.from)) {
          ctx.addIssue({
            code: 'custom',
            message: `Edge source "${edge.from}" does not exist in scene "${scene.title}" nodes.`,
            path: ['scenes', index, 'edges', edgeIdx, 'from'],
          });
        }
        if (!nodeIds.has(edge.to)) {
          ctx.addIssue({
            code: 'custom',
            message: `Edge target "${edge.to}" does not exist in scene "${scene.title}" nodes.`,
            path: ['scenes', index, 'edges', edgeIdx, 'to'],
          });
        }
      });

      const checkTimeline = (actions: TimelineAction[], basePath: (string | number)[]) => {
        actions.forEach((act, actIdx) => {
          if (act.action === 'flow') {
            if (!nodeIds.has(act.from)) {
              ctx.addIssue({
                code: 'custom',
                message: `Flow "from" node "${act.from}" missing in scene "${scene.title}".`,
                path: [...basePath, actIdx, 'from'],
              });
            }
            if (!nodeIds.has(act.to)) {
              ctx.addIssue({
                code: 'custom',
                message: `Flow "to" node "${act.to}" missing in scene "${scene.title}".`,
                path: [...basePath, actIdx, 'to'],
              });
            }
          } else if (
            act.action === 'highlight' ||
            act.action === 'show' ||
            act.action === 'hide' ||
            act.action === 'alert' ||
            act.action === 'block' ||
            act.action === 'progress'
          ) {
            if (!nodeIds.has(act.target)) {
              ctx.addIssue({
                code: 'custom',
                message: `Action "${act.action}" target "${act.target}" missing in scene "${scene.title}".`,
                path: [...basePath, actIdx, 'target'],
              });
            }
          } else if (act.action === 'code' && act.anchor && !nodeIds.has(act.anchor)) {
            ctx.addIssue({
              code: 'custom',
              message: `Code anchor "${act.anchor}" missing in scene "${scene.title}".`,
              path: [...basePath, actIdx, 'anchor'],
            });
          }
        });
      };

      checkTimeline(scene.timeline, ['scenes', index, 'timeline']);
      if (scene.defenderOverride?.timeline) {
        checkTimeline(scene.defenderOverride.timeline, [
          'scenes',
          index,
          'defenderOverride',
          'timeline',
        ]);
      }
    });

    // 3. Final scene must be a recap scene.
    const lastScene = lesson.scenes[lesson.scenes.length - 1];
    if (lastScene && lastScene.type !== 'recap') {
      ctx.addIssue({
        code: 'custom',
        message: 'Every lesson must end with a "recap" scene.',
        path: ['scenes', lesson.scenes.length - 1, 'type'],
      });
    }

    // 4. Safety check: ensure no non-lab public IPv4 addresses appear in lesson content.
    const rawSerialized = JSON.stringify({
      scenario: lesson.scenario,
      scenes: lesson.scenes,
      quiz: lesson.quiz,
    });
    const disallowedIps = findDisallowedPublicIPs(rawSerialized);
    if (disallowedIps.length > 0) {
      ctx.addIssue({
        code: 'custom',
        message: `Safety rule: disallowed non-lab IPv4 addresses detected (${disallowedIps.join(', ')}). Use private RFC 1918 or RFC 5737 lab ranges only.`,
        path: ['scenes'],
      });
    }
  });

export type ModuleSlug = z.infer<typeof ModuleSlugSchema>;
export type SceneType = z.infer<typeof SceneTypeSchema>;
export type NodeKind = z.infer<typeof NodeKindSchema>;
export type NodeTone = z.infer<typeof NodeToneSchema>;
export type PillTone = z.infer<typeof PillToneSchema>;
export type ViewFilter = z.infer<typeof ViewFilterSchema>;
export type LanguageCode = z.infer<typeof LanguageCodeSchema>;
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
export type Metric = z.infer<typeof MetricSchema>;
export type ZoneData = z.infer<typeof ZoneSchema>;
export type SceneNode = z.infer<typeof SceneNodeSchema>;
export type SceneEdge = z.infer<typeof SceneEdgeSchema>;
export type TimelineAction = z.infer<typeof TimelineActionSchema>;
export type LogEntry = z.infer<typeof LogEntrySchema>;
export type MitreTag = z.infer<typeof MitreTagSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
