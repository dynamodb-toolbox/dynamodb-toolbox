import type { RecordSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'
import type { TransformedValueJSONSchema } from './schema.js'
import { getTransformedValueJSONSchema } from './schema.js'

/**
 * JSON Schema of a transformed `record` value.
 */
export type TransformedRecordJSONSchema<SCHEMA extends RecordSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & {
    type: 'object'
    propertyNames: TransformedValueJSONSchema<SCHEMA['keys']>
    additionalProperties: TransformedValueJSONSchema<SCHEMA['elements']>
  }
>

/**
 * Build the JSON Schema of a transformed `record` value.
 */
export const getTransformedRecordJSONSchema = <SCHEMA extends RecordSchema>(
  schema: SCHEMA
): TransformedRecordJSONSchema<SCHEMA> => ({
  ...getJSONSchemaMeta(schema),
  type: 'object',
  propertyNames: getTransformedValueJSONSchema<SCHEMA['keys']>(schema.keys),
  additionalProperties: getTransformedValueJSONSchema<SCHEMA['elements']>(schema.elements)
})
