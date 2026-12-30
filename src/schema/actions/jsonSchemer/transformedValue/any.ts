import type { AnySchema } from '~/schema/index.js'
import type { Transformer } from '~/transformers/index.js'

import type { JSONSchemaMeta } from '../utils.js'
import { getJSONSchemaMeta } from '../utils.js'
import type { WithJSONSchemaEncoding } from './utils.js'

/**
 * JSON Schema of a transformed `any` value.
 */
export type TransformedAnyJSONSchema<SCHEMA extends AnySchema> = WithJSONSchemaEncoding<
  SCHEMA,
  JSONSchemaMeta<SCHEMA>
>

/**
 * Build the JSON Schema of a transformed `any` value.
 */
export const getTransformedAnyJSONSchema = <SCHEMA extends AnySchema>(
  schema: SCHEMA
): TransformedAnyJSONSchema<SCHEMA> => {
  const meta = getJSONSchemaMeta(schema)
  const transformer = schema.props.transform as Transformer | undefined

  if (transformer?.encodeJSONSchema === undefined) {
    return meta as TransformedAnyJSONSchema<SCHEMA>
  }

  return transformer.encodeJSONSchema(meta) as TransformedAnyJSONSchema<SCHEMA>
}
