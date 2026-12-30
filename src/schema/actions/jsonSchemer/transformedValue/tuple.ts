import type { TupleSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'
import type { TransformedValueJSONSchemaRec } from './schema.js'
import { getTransformedValueJSONSchema } from './schema.js'

/**
 * JSON Schema of a transformed `tuple` value.
 */
export type TransformedTupleJSONSchema<SCHEMA extends TupleSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & {
    type: 'array'
    items: TransformedValueJSONSchemaRec<SCHEMA['elements']>
    minItems: SCHEMA['elements']['length']
    maxItems: SCHEMA['elements']['length']
  }
>

/**
 * Build the JSON Schema of a transformed `tuple` value.
 */
export const getTransformedTupleJSONSchema = <SCHEMA extends TupleSchema>(
  schema: SCHEMA
): TransformedTupleJSONSchema<SCHEMA> => ({
  ...getJSONSchemaMeta(schema),
  type: 'array',
  items: schema.elements.map(element =>
    getTransformedValueJSONSchema(element)
  ) as TransformedValueJSONSchemaRec<SCHEMA['elements']>,
  minItems: schema.elements.length,
  maxItems: schema.elements.length
})
