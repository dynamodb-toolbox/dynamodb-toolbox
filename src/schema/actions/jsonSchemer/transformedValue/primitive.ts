import type { Call } from 'hotscript'

import { binaryToBase64 } from '~/schema/actions/utils/binaryToBase64.js'
import type { PrimitiveSchema, ResolvedPrimitiveSchema } from '~/schema/index.js'
import type { Transformer, TypeModifier } from '~/transformers/index.js'
import type { ComputeObject } from '~/types/computeObject.js'
import { isBigInt } from '~/utils/validation/isBigInt.js'
import { isBinary } from '~/utils/validation/isBinary.js'

import type { JSONSchemaMeta, PrimitiveJSONSchema, PrimitiveJSONSchemaEnum } from '../utils.js'
import { getJSONSchemaMeta, getPrimitiveJSONSchema } from '../utils.js'
import type { WithJSONSchemaEncoding } from './utils.js'

/**
 * JSON Schema of a transformed primitive value.
 */
export type TransformedPrimitiveJSONSchema<SCHEMA extends PrimitiveSchema> =
  SCHEMA['props'] extends { transform: Transformer }
    ? WithJSONSchemaEncoding<SCHEMA, ComputeObject<JSONSchemaMeta<SCHEMA> & EncodedEnum<SCHEMA>>>
    : PrimitiveJSONSchema<SCHEMA>

type EncodedEnum<SCHEMA extends PrimitiveSchema> = SCHEMA['props'] extends {
  transform: infer TRANSFORMER extends Transformer
  enum: infer ENUM extends unknown[]
}
  ? { enum: EncodedEnumValues<TRANSFORMER, ENUM> }
  : {}

type EncodedEnumValues<TRANSFORMER extends Transformer, ENUM extends unknown[]> = {
  [INDEX in keyof ENUM]: Call<TypeModifier<TRANSFORMER>, ENUM[INDEX]>
} extends infer ENCODED extends ResolvedPrimitiveSchema[]
  ? PrimitiveJSONSchemaEnum<ENCODED>
  : unknown[]

const toJSONValue = (value: unknown): unknown => {
  if (isBigInt(value)) {
    return value.toString()
  }

  return isBinary(value) ? binaryToBase64(value) : value
}

/**
 * Build the JSON Schema of a transformed primitive value.
 */
export const getTransformedPrimitiveJSONSchema = <SCHEMA extends PrimitiveSchema>(
  schema: SCHEMA
): TransformedPrimitiveJSONSchema<SCHEMA> => {
  const transformer = schema.props.transform as Transformer | undefined
  if (transformer === undefined) {
    return getPrimitiveJSONSchema(schema) as TransformedPrimitiveJSONSchema<SCHEMA>
  }

  const jsonSchema: Record<string, unknown> = getJSONSchemaMeta(schema)

  const enumValues = schema.props.enum
  if (enumValues !== undefined) {
    jsonSchema.enum = enumValues.map(value => toJSONValue(transformer.encode(value)))
  }

  if (transformer.encodeJSONSchema === undefined) {
    return jsonSchema as TransformedPrimitiveJSONSchema<SCHEMA>
  }

  return transformer.encodeJSONSchema(jsonSchema) as TransformedPrimitiveJSONSchema<SCHEMA>
}
