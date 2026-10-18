/** Strict parsing of model JSON and provider-owned capability declarations. */
import { z } from 'zod';
import type { QueryConfig } from './types.ts';
/** Build resource-bounded parsing once per configured service.
 * @param config - Validated deployment limits.
 * @returns A strict parser preserving all action distinctions.
 */
export declare function requestParser(config: QueryConfig): z.ZodDiscriminatedUnion<[z.ZodObject<{
    action: z.ZodLiteral<"discover">;
    dataset: z.ZodOptional<z.ZodString>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"search">;
    query: z.ZodOptional<z.ZodString>;
    filters: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean]>>>;
    page: z.ZodOptional<z.ZodObject<{
        limit: z.ZodOptional<z.ZodNumber>;
        cursor: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    dataset: z.ZodString;
    purpose: z.ZodString;
    fields: z.ZodArray<z.ZodString>;
    scope: z.ZodOptional<z.ZodObject<{
        platform: z.ZodOptional<z.ZodString>;
        site: z.ZodOptional<z.ZodString>;
        storeId: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    period: z.ZodOptional<z.ZodObject<{
        start: z.ZodISODateTime;
        end: z.ZodISODateTime;
        granularity: z.ZodEnum<{
            day: "day";
            week: "week";
            month: "month";
        }>;
    }, z.core.$strict>>;
    freshness: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        mode: z.ZodLiteral<"stored">;
    }, z.core.$strict>, z.ZodObject<{
        mode: z.ZodLiteral<"verified_since">;
        after: z.ZodISODateTime;
    }, z.core.$strict>], "mode">>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"get">;
    target: z.ZodObject<{
        id: z.ZodString;
        revision: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>;
    dataset: z.ZodString;
    purpose: z.ZodString;
    fields: z.ZodArray<z.ZodString>;
    scope: z.ZodOptional<z.ZodObject<{
        platform: z.ZodOptional<z.ZodString>;
        site: z.ZodOptional<z.ZodString>;
        storeId: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    period: z.ZodOptional<z.ZodObject<{
        start: z.ZodISODateTime;
        end: z.ZodISODateTime;
        granularity: z.ZodEnum<{
            day: "day";
            week: "week";
            month: "month";
        }>;
    }, z.core.$strict>>;
    freshness: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        mode: z.ZodLiteral<"stored">;
    }, z.core.$strict>, z.ZodObject<{
        mode: z.ZodLiteral<"verified_since">;
        after: z.ZodISODateTime;
    }, z.core.$strict>], "mode">>;
}, z.core.$strict>], "action">;
/** Parsed requests still carry unbranded model strings until resolution. */
export type ParsedRequest = z.infer<ReturnType<typeof requestParser>>;
/** Descriptor JSON is configuration, so malformed declarations fail at registration. */
export declare const descriptorParser: z.ZodObject<{
    id: z.ZodString;
    description: z.ZodString;
    storageCategory: z.ZodEnum<{
        shared_facts: "shared_facts";
        native_result: "native_result";
    }>;
    scopeDimensions: z.ZodArray<z.ZodEnum<{
        platform: "platform";
        site: "site";
        storeId: "storeId";
    }>>;
    requiredScope: z.ZodArray<z.ZodEnum<{
        platform: "platform";
        site: "site";
        storeId: "storeId";
    }>>;
    requiresPeriod: z.ZodBoolean;
    fields: z.ZodRecord<z.ZodString, z.ZodObject<{
        type: z.ZodEnum<{
            string: "string";
            number: "number";
            boolean: "boolean";
            json: "json";
        }>;
        description: z.ZodString;
    }, z.core.$strict>>;
    filters: z.ZodRecord<z.ZodString, z.ZodObject<{
        type: z.ZodEnum<{
            string: "string";
            number: "number";
            boolean: "boolean";
        }>;
    }, z.core.$strict>>;
    freshnessModes: z.ZodArray<z.ZodEnum<{
        stored: "stored";
        verified_since: "verified_since";
    }>>;
}, z.core.$strict>;
