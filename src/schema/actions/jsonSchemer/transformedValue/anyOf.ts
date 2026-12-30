import type { AnyOfSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'
import type { TransformedValueJSONSchemaRec } from './schema.js'
import { getTransformedValueJSONSchema } from './schema.js'

/**
 * JSON Schema of a transformed `anyOf` value.
 */
export type TransformedAnyOfJSONSchema<SCHEMA extends AnyOfSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & {
    anyOf: TransformedValueJSONSchemaRec<SCHEMA['elements']>
  }
>

/**
 * Build the JSON Schema of a transformed `anyOf` value.
 */
export const getTransformedAnyOfJSONSchema = <SCHEMA extends AnyOfSchema>(
  schema: SCHEMA
): TransformedAnyOfJSONSchema<SCHEMA> => ({
  ...getJSONSchemaMeta(schema),
  anyOf: schema.elements.map(element =>
    getTransformedValueJSONSchema(element)
  ) as TransformedValueJSONSchemaRec<SCHEMA['elements']>
})
