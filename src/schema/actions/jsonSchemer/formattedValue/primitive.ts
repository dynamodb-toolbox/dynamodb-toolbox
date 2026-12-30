import type { PrimitiveSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import type { JSONSchemaMeta, PrimitiveJSONSchema } from '../utils.js'
import { getJSONSchemaMeta, getPrimitiveJSONSchema } from '../utils.js'

/**
 * JSON Schema of a formatted primitive value.
 */
export type FormattedPrimitiveJSONSchema<SCHEMA extends PrimitiveSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & PrimitiveJSONSchema<SCHEMA>
>

/**
 * Build the JSON Schema of a formatted primitive value.
 */
export const getFormattedPrimitiveJSONSchema = <SCHEMA extends PrimitiveSchema>(
  schema: SCHEMA
): FormattedPrimitiveJSONSchema<SCHEMA> =>
  ({
    ...getJSONSchemaMeta(schema),
    ...getPrimitiveJSONSchema(schema)
  }) as FormattedPrimitiveJSONSchema<SCHEMA>
