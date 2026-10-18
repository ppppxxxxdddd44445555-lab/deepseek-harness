/** Strict parsing of model JSON and provider-owned capability declarations. */
import { z } from 'zod'
import type { QueryConfig } from './types.ts'

const text = z.string().trim().min(1)
const dimension = z.enum(['platform', 'site', 'storeId'])
const fieldName = text.refine(value => value !== '*')
const scope = z.object({ platform: text.optional(), site: text.optional(), storeId: text.optional() }).strict()
const instant = z.iso.datetime({ offset: true })
const period = z.object({
  start: instant, end: instant, granularity: z.enum(['day', 'week', 'month']),
}).strict().refine(value => Date.parse(value.start) < Date.parse(value.end))
const freshness = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('stored') }).strict(),
  z.object({ mode: z.literal('verified_since'), after: instant }).strict(),
])
const primitive = z.union([text, z.number().finite(), z.boolean()])

/** Build resource-bounded parsing once per configured service.
 * @param config - Validated deployment limits.
 * @returns A strict parser preserving all action distinctions.
 */
export function requestParser(config: QueryConfig) {
  const fields = z.array(fieldName).min(1).max(config.maxFields)
    .refine(value => new Set(value).size === value.length)
  const common = { dataset: text, purpose: text, fields, scope: scope.optional(), period: period.optional(), freshness: freshness.optional() }
  return z.discriminatedUnion('action', [
    z.object({ action: z.literal('discover'), dataset: text.optional() }).strict(),
    z.object({
      ...common, action: z.literal('search'), query: text.optional(),
      filters: z.record(fieldName, primitive).optional(),
      page: z.object({ limit: z.number().int().positive().max(config.maxPageSize).optional(), cursor: text.optional() }).strict().optional(),
    }).strict().refine(value => Boolean(value.query || Object.keys(value.filters ?? {}).length)),
    z.object({
      ...common, action: z.literal('get'),
      target: z.object({ id: text, revision: text.optional() }).strict(),
    }).strict(),
  ])
}

/** Parsed requests still carry unbranded model strings until resolution. */
export type ParsedRequest = z.infer<ReturnType<typeof requestParser>>

/** Descriptor JSON is configuration, so malformed declarations fail at registration. */
export const descriptorParser = z.object({
  id: text, description: text, storageCategory: z.enum(['shared_facts', 'native_result']),
  scopeDimensions: z.array(dimension).refine(value => new Set(value).size === value.length),
  requiredScope: z.array(dimension).refine(value => new Set(value).size === value.length),
  requiresPeriod: z.boolean(),
  fields: z.record(fieldName, z.object({ type: z.enum(['string', 'number', 'boolean', 'json']), description: text }).strict())
    .refine(value => Object.keys(value).length > 0),
  filters: z.record(fieldName, z.object({ type: z.enum(['string', 'number', 'boolean']) }).strict()),
  freshnessModes: z.array(z.enum(['stored', 'verified_since'])).min(1)
    .refine(value => value.includes('stored') && new Set(value).size === value.length),
}).strict().refine(value => value.requiredScope.every(key => value.scopeDimensions.includes(key)))
