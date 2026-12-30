import type { ItemSchema } from '~/schema/item/index.js'
import type { ComputeObject } from '~/types/computeObject.js'

import { getJSONSchemaMeta } from '../utils.js'
import type { JSONSchemaMeta } from '../utils.js'
import type { TransformedValueJSONSchema } from './schema.js'
import { getTransformedValueJSONSchema } from './schema.js'
import type { RequiredProperties } from './utils.js'

/**
 * JSON Schema of a transformed `item` value.
 */
export type TransformedItemJSONSchema<
  SCHEMA extends ItemSchema,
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
 * Build the JSON Schema of a transformed `item` value.
 */
export const getTransformedItemJSONSchema = <SCHEMA extends ItemSchema>(
  schema: SCHEMA
): TransformedItemJSONSchema<SCHEMA> => {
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
  } as TransformedItemJSONSchema<SCHEMA>
}
