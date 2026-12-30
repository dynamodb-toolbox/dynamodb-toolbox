import type {
  BinarySchema,
  NumberSchema,
  PrimitiveSchema,
  ResolvedPrimitiveSchema,
  Schema
} from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'
import { isBigInt } from '~/utils/validation/isBigInt.js'

/**
 * JSON Schema metadata (title, description, examples) carried by a schema.
 */
export type JSONSchemaMeta<SCHEMA extends Schema> = SCHEMA extends { props: { meta: infer META } }
  ? (META extends { title: infer TITLE } ? { title: TITLE } : unknown) &
      (META extends { description: infer DESCRIPTION } ? { description: DESCRIPTION } : unknown) &
      (META extends { examples: infer EXAMPLES } ? { examples: EXAMPLES } : unknown)
  : {}

/**
 * Extract a schema's JSON Schema metadata into a plain object.
 */
export const getJSONSchemaMeta = <SCHEMA extends Schema>({
  props: { meta }
}: SCHEMA): JSONSchemaMeta<SCHEMA> => {
  if (meta === undefined) {
    return {} as JSONSchemaMeta<SCHEMA>
  }

  const metaJSONSchema: Record<string, unknown> = {}

  if (meta.title !== undefined) {
    metaJSONSchema.title = meta.title
  }

  if (meta.description !== undefined) {
    metaJSONSchema.description = meta.description
  }

  if (meta.examples !== undefined) {
    metaJSONSchema.examples = meta.examples
  }

  return metaJSONSchema as JSONSchemaMeta<SCHEMA>
}

/**
 * JSON representation of `enum` values.
 */
export type PrimitiveJSONSchemaEnum<ENUM extends ResolvedPrimitiveSchema[]> = {
  [INDEX in keyof ENUM]: ENUM[INDEX] extends bigint
    ? `${ENUM[INDEX]}`
    : ENUM[INDEX] extends Uint8Array
      ? string
      : ENUM[INDEX]
}

/**
 * Encode a binary as a base64 string.
 *
 * @debt dependency "Use the native `Uint8Array.prototype.toBase64` once Node 25 is the minimum supported version"
 */
export const binaryToBase64 = (binary: Uint8Array): string =>
  btoa(Array.from(binary, byte => String.fromCharCode(byte)).join(''))

type PrimitiveJSONSchemaType<SCHEMA extends PrimitiveSchema> = SCHEMA extends BinarySchema
  ? 'string'
  : SCHEMA extends NumberSchema
    ? SCHEMA['props'] extends { big: true; enum: unknown[] }
      ? [Extract<SCHEMA['props']['enum'][number], bigint>] extends [never]
        ? 'number'
        : ['number', 'string']
      : 'number'
    : SCHEMA['type']

/**
 * JSON Schema of a primitive schema. Binaries are base64-encoded and `bigint`s stringified.
 */
export type PrimitiveJSONSchema<SCHEMA extends PrimitiveSchema> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & { type: PrimitiveJSONSchemaType<SCHEMA> } & (SCHEMA['props'] extends {
      enum: unknown[]
    }
      ? { enum: PrimitiveJSONSchemaEnum<SCHEMA['props']['enum']> }
      : {})
>

/**
 * Build the JSON Schema of a primitive schema.
 */
export const getPrimitiveJSONSchema = <SCHEMA extends PrimitiveSchema>(
  schema: SCHEMA
): PrimitiveJSONSchema<SCHEMA> => {
  const meta = getJSONSchemaMeta(schema)

  switch (schema.type) {
    case 'binary': {
      const { enum: enumValues } = schema.props

      return {
        ...meta,
        type: 'string',
        ...(enumValues !== undefined ? { enum: enumValues.map(binaryToBase64) } : {})
      } as PrimitiveJSONSchema<SCHEMA>
    }
    case 'number': {
      const { big, enum: enumValues } = schema.props

      if (!big) {
        return {
          ...meta,
          type: 'number',
          ...(enumValues !== undefined ? { enum: enumValues } : {})
        } as PrimitiveJSONSchema<SCHEMA>
      }

      let hasBigInt = false
      const jsonEnum = enumValues?.map(value => {
        if (!isBigInt(value)) {
          return value
        }

        hasBigInt = true
        return value.toString()
      })

      return {
        ...meta,
        type: hasBigInt ? ['number', 'string'] : 'number',
        ...(jsonEnum !== undefined ? { enum: jsonEnum } : {})
      } as PrimitiveJSONSchema<SCHEMA>
    }
    default: {
      const { enum: enumValues } = schema.props

      return {
        ...meta,
        type: schema.type,
        ...(enumValues !== undefined ? { enum: enumValues } : {})
      } as PrimitiveJSONSchema<SCHEMA>
    }
  }
}
