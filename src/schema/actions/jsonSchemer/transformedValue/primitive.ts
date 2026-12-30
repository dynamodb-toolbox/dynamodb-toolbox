import type { BinarySchema, PrimitiveSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'

/**
 * JSON Schema of a transformed primitive value.
 */
export type TransformedPrimitiveJSONSchema<SCHEMA extends PrimitiveSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> &
    (SCHEMA extends BinarySchema ? { type: 'string' } : { type: SCHEMA['type'] })
>

/**
 * Build the JSON Schema of a transformed primitive value.
 */
export const getTransformedPrimitiveJSONSchema = <SCHEMA extends PrimitiveSchema>(
  schema: SCHEMA
): TransformedPrimitiveJSONSchema<SCHEMA> => {
  const meta = getJSONSchemaMeta(schema)

  // TODO: Transforms like jsonStringify ?
  // TODO: Enums

  if (schema.type === 'binary') {
    return { ...meta, type: 'string' } as TransformedPrimitiveJSONSchema<SCHEMA>
  }

  return { ...meta, type: schema.type } as TransformedPrimitiveJSONSchema<SCHEMA>
}
