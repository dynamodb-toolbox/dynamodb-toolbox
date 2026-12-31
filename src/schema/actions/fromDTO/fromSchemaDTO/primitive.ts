import type { ISchemaDTO } from '~/schema/actions/dto/index.js'
import { binary } from '~/schema/binary/index.js'
import { boolean } from '~/schema/boolean/index.js'
import type { PrimitiveSchema } from '~/schema/index.js'
import { nul } from '~/schema/null/index.js'
import { number } from '~/schema/number/index.js'
import { string } from '~/schema/string/index.js'
import { isString } from '~/utils/validation/isString.js'

import { fromTransformerDTO } from './transformer.js'

type PrimitiveSchemaDTO = Extract<
  ISchemaDTO,
  { type: 'null' | 'boolean' | 'number' | 'string' | 'binary' }
>

const charCodeAt0 = (str: string): number => str.charCodeAt(0)

/**
 * @debt feature "handle defaults, links & validators"
 */
export const fromPrimitiveSchemaDTO = (dto: PrimitiveSchemaDTO): PrimitiveSchema => {
  const {
    keyDefault,
    putDefault,
    updateDefault,
    keyLink,
    putLink,
    updateLink,
    transform,
    ...dtoProps
  } = dto
  keyDefault
  putDefault
  updateDefault
  keyLink
  putLink
  updateLink

  // Custom transformers cannot be rebuilt from their DTO, so they are dropped
  const transformer = transform !== undefined ? fromTransformerDTO(transform) : null
  const props = { ...dtoProps, ...(transformer ? { transform: transformer } : {}) }

  switch (props.type) {
    case 'null': {
      return nul(props)
    }
    case 'boolean': {
      return boolean(props)
    }
    case 'number': {
      const { enum: _enum, ...rest } = props
      const schema = number(rest)

      if (!_enum) {
        return schema
      }

      return rest.big
        ? schema.enum(..._enum.map(value => (isString(value) ? BigInt(value) : value)))
        : schema.enum(..._enum.map(Number))
    }
    case 'string': {
      const { enum: _enum, ...rest } = props
      const schema = string(rest)

      return _enum ? schema.enum(..._enum) : schema
    }
    case 'binary': {
      const { enum: _enum, ...rest } = props
      const schema = binary(rest)

      if (!_enum) {
        return schema
      }

      return schema.enum(
        ..._enum.map(value => new Uint8Array(atob(value).split('').map(charCodeAt0)))
      )
    }
  }
}
