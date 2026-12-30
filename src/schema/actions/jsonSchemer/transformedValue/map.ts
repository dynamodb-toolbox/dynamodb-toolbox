import type { MapSchema } from '~/schema/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import type { JSONSchemaMeta } from '../utils.js'
import { getJSONSchemaMeta } from '../utils.js'
import type { TransformedValueJSONSchema } from './schema.js'
import { getTransformedValueJSONSchema } from './schema.js'
import type { RequiredProperties } from './utils.js'

/**
 * JSON Schema of a transformed `map` value.
 */
export type TransformedMapJSONSchema<
  SCHEMA extends MapSchema,
  REQUIRED_PROPERTIES extends string = RequiredProperties<SCHEMA>
> = ComputeObject<
  JSONSchemaMeta<SCHEMA> & {
    type: 'object'
    properties: {
      [
        KEY in keyof SCHEMA['attributes'] as SCHEMA['attributes'][KEY]['props'] extends {
          savedAs: string
        }
          ? SCHEMA['attributes'][KEY]['props']['savedAs']
          : KEY
      ]: TransformedValueJSONSchema<SCHEMA['attributes'][KEY]>
    }
  } & ([REQUIRED_PROPERTIES] extends [never] ? {} : { required: REQUIRED_PROPERTIES[] }) &
    (SCHEMA['props'] extends { strict: true } ? { additionalProperties: false } : {})
>

/**
 * Build the JSON Schema of a transformed `map` value.
 */
export const getTransformedMapJSONSchema = <SCHEMA extends MapSchema>(
  schema: SCHEMA
): TransformedMapJSONSchema<SCHEMA> => {
  const attrEntries = Object.entries(schema.attributes)

  const requiredProperties = attrEntries
    .filter(([, { props }]) => props.required !== 'never')
    .map(([attributeName, attribute]) => attribute.props.savedAs ?? attributeName)

  return {
    ...getJSONSchemaMeta(schema),
    type: 'object',
    properties: Object.fromEntries(
      attrEntries.map(([attributeName, attribute]) => [
        attribute.props.savedAs ?? attributeName,
        getTransformedValueJSONSchema(attribute)
      ])
    ),
    ...(requiredProperties.length > 0 ? { required: requiredProperties } : {}),
    ...(schema.props.strict ? { additionalProperties: false } : {})
  } as TransformedMapJSONSchema<SCHEMA>
}
