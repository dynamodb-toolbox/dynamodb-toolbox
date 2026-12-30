import type { PrimitiveSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta, getPrimitiveJSONSchema } from '../utils.js'
import type { JSONSchemaMeta, PrimitiveJSONSchema } from '../utils.js'

/**
 * JSON Schema of a transformed primitive value.
 */
export type TransformedPrimitiveJSONSchema<SCHEMA extends PrimitiveSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & PrimitiveJSONSchema<SCHEMA>
>

/**
 * Build the JSON Schema of a transformed primitive value.
 */
export const getTransformedPrimitiveJSONSchema = <SCHEMA extends PrimitiveSchema>(
  schema: SCHEMA
): TransformedPrimitiveJSONSchema<SCHEMA> =>
  // TODO: Apply `transform` to the type and enum
  ({
    ...getJSONSchemaMeta(schema),
    ...getPrimitiveJSONSchema(schema)
  }) as TransformedPrimitiveJSONSchema<SCHEMA>
