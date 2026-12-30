import type { SetSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'
import type { TransformedValueJSONSchema } from './schema.js'
import { getTransformedValueJSONSchema } from './schema.js'

/**
 * JSON Schema of a transformed `set` value.
 */
export type TransformedSetJSONSchema<SCHEMA extends SetSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & {
    type: 'array'
    items: TransformedValueJSONSchema<SCHEMA['elements']>
    uniqueItems: true
  }
>

/**
 * Build the JSON Schema of a transformed `set` value.
 */
export const getTransformedSetJSONSchema = <SCHEMA extends SetSchema>(
  schema: SCHEMA
): TransformedSetJSONSchema<SCHEMA> => ({
  ...getJSONSchemaMeta(schema),
  type: 'array',
  items: getTransformedValueJSONSchema<SCHEMA['elements']>(schema.elements),
  uniqueItems: true
})
