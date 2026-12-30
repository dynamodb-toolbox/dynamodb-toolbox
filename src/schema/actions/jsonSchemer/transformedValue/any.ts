import type { AnySchema } from '~/schema/index.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'

/**
 * JSON Schema of a transformed `any` value.
 */
export type TransformedAnyJSONSchema<SCHEMA extends AnySchema> = JSONSchemaMeta<SCHEMA>

/**
 * Build the JSON Schema of a transformed `any` value.
 */
export const getTransformedAnyJSONSchema = <SCHEMA extends AnySchema>(
  schema: SCHEMA
): TransformedAnyJSONSchema<SCHEMA> => {
  const meta = getJSONSchemaMeta(schema)

  // TODO: Transforms like jsonStringify ?

  return meta
}
