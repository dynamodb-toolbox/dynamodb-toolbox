import type { ItemSchema, MapSchema, Never } from '~/schema/index.js'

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
