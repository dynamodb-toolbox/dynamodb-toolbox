import type { Call, Identity } from 'hotscript'

import type { AnySchema, ItemSchema, MapSchema, Never, PrimitiveSchema } from '~/schema/index.js'
import type { JSONSchemaModifier, Transformer } from '~/transformers/index.js'

/**
 * Transformed names of the non-optional properties of a `map` or `item`.
 */
export type RequiredProperties<SCHEMA extends MapSchema | ItemSchema> = ItemSchema extends SCHEMA
  ? string
  : MapSchema extends SCHEMA
    ? string
    : {
        [
          KEY in Extract<keyof SCHEMA['attributes'], string>
        ]: SCHEMA['attributes'][KEY]['props'] extends {
          required: Never
        }
          ? never
          : SCHEMA['attributes'][KEY]['props'] extends {
                savedAs: string
              }
            ? SCHEMA['attributes'][KEY]['props']['savedAs']
            : KEY
      }[Extract<keyof SCHEMA['attributes'], string>]

/**
 * Apply the JSON Schema encoding of a schema's transformer to `JSON_SCHEMA`, left as is if there is none.
 */
export type WithJSONSchemaEncoding<SCHEMA extends AnySchema | PrimitiveSchema, JSON_SCHEMA> = Call<
  SCHEMA['props'] extends { transform: Transformer }
    ? JSONSchemaModifier<SCHEMA['props']['transform']>
    : Identity,
  JSON_SCHEMA
>
