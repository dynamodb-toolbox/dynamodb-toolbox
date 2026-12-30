import type {
  AnyOfSchema,
  AnySchema,
  ItemSchema,
  ListSchema,
  MapSchema,
  PrimitiveSchema,
  RecordSchema,
  Schema,
  SetSchema,
  TupleSchema
} from '~/schema/index.js'

import type { TransformedAnyJSONSchema } from './any.js'
import { getTransformedAnyJSONSchema } from './any.js'
import type { TransformedAnyOfJSONSchema } from './anyOf.js'
import { getTransformedAnyOfJSONSchema } from './anyOf.js'
import type { TransformedItemJSONSchema } from './item.js'
import { getTransformedItemJSONSchema } from './item.js'
import type { TransformedListJSONSchema } from './list.js'
import { getTransformedListJSONSchema } from './list.js'
import type { TransformedMapJSONSchema } from './map.js'
import { getTransformedMapJSONSchema } from './map.js'
import type { TransformedPrimitiveJSONSchema } from './primitive.js'
import { getTransformedPrimitiveJSONSchema } from './primitive.js'
import type { TransformedRecordJSONSchema } from './record.js'
import { getTransformedRecordJSONSchema } from './record.js'
import type { TransformedSetJSONSchema } from './set.js'
import { getTransformedSetJSONSchema } from './set.js'
import type { TransformedTupleJSONSchema } from './tuple.js'
import { getTransformedTupleJSONSchema } from './tuple.js'

/**
 * Dispatch a schema to the JSON Schema builder of its type.
 */
export const getTransformedValueJSONSchema = <SCHEMA extends Schema>(
  schema: SCHEMA
): TransformedValueJSONSchema<SCHEMA> => {
  switch (schema.type) {
    case 'any':
      return getTransformedAnyJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'null':
    case 'boolean':
    case 'number':
    case 'string':
    case 'binary':
      return getTransformedPrimitiveJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'set':
      return getTransformedSetJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'list':
      return getTransformedListJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'tuple':
      return getTransformedTupleJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'map':
      return getTransformedMapJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'record':
      return getTransformedRecordJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'anyOf':
      return getTransformedAnyOfJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
    case 'item':
      return getTransformedItemJSONSchema(schema) as TransformedValueJSONSchema<SCHEMA>
  }
}

/**
 * JSON Schema of a transformed value, for any schema type.
 */
export type TransformedValueJSONSchema<SCHEMA extends Schema> = Schema extends SCHEMA
  ? Record<string, unknown>
  : | (SCHEMA extends AnySchema ? TransformedAnyJSONSchema<SCHEMA> : never)
    | (SCHEMA extends PrimitiveSchema ? TransformedPrimitiveJSONSchema<SCHEMA> : never)
    | (SCHEMA extends SetSchema ? TransformedSetJSONSchema<SCHEMA> : never)
    | (SCHEMA extends ListSchema ? TransformedListJSONSchema<SCHEMA> : never)
    | (SCHEMA extends TupleSchema ? TransformedTupleJSONSchema<SCHEMA> : never)
    | (SCHEMA extends MapSchema ? TransformedMapJSONSchema<SCHEMA> : never)
    | (SCHEMA extends RecordSchema ? TransformedRecordJSONSchema<SCHEMA> : never)
    | (SCHEMA extends AnyOfSchema ? TransformedAnyOfJSONSchema<SCHEMA> : never)
    | (SCHEMA extends ItemSchema ? TransformedItemJSONSchema<SCHEMA> : never)

/**
 * JSON Schemas of a tuple of transformed values, preserving positions.
 */
export type TransformedValueJSONSchemaRec<
  SCHEMAS extends Schema[],
  RESULTS extends unknown[] = []
> = number extends SCHEMAS['length']
  ? TransformedValueJSONSchema<SCHEMAS[number]>[]
  : SCHEMAS extends [infer SCHEMAS_HEAD, ...infer SCHEMAS_TAIL]
    ? SCHEMAS_HEAD extends Schema
      ? SCHEMAS_TAIL extends Schema[]
        ? TransformedValueJSONSchemaRec<
            SCHEMAS_TAIL,
            [...RESULTS, TransformedValueJSONSchema<SCHEMAS_HEAD>]
          >
        : never
      : never
    : RESULTS
