import type { ListSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'
import { getTransformedValueJSONSchema } from './schema.js'
import type { TransformedValueJSONSchema } from './schema.js'

/**
 * JSON Schema of a transformed `list` value.
 */
export type TransformedListJSONSchema<SCHEMA extends ListSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & {
    type: 'array'
    items: TransformedValueJSONSchema<SCHEMA['elements']>
  }
>

/**
 * Build the JSON Schema of a transformed `list` value.
 */
export const getTransformedListJSONSchema = <SCHEMA extends ListSchema>(
  schema: SCHEMA
): TransformedListJSONSchema<SCHEMA> => ({
  ...getJSONSchemaMeta(schema),
  type: 'array',
  items: getTransformedValueJSONSchema<SCHEMA['elements']>(schema.elements)
})
