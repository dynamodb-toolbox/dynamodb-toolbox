import { binaryToBase64 } from '~/schema/actions/utils/binaryToBase64.js'
import type { PrimitiveSchema } from '~/schema/index.js'
import { isSerializableTransformer } from '~/transformers/index.js'
import { isBigInt } from '~/utils/validation/isBigInt.js'

import type { PrimitiveSchemaDTO } from '../types.js'
import { getDefaultsDTO } from './utils.js'

/**
 * @debt feature "handle defaults, links & validators DTOs"
 */
export const getPrimitiveSchemaDTO = (schema: PrimitiveSchema): PrimitiveSchemaDTO => {
  const defaultsDTO = getDefaultsDTO(schema)

  const { props } = schema
  const { required, hidden, key, savedAs, meta, transform } = props

  const attrDTO = {
    type: schema.type,
    ...(required !== undefined && required !== 'atLeastOnce' ? { required } : {}),
    ...(hidden !== undefined && hidden !== false ? { hidden } : {}),
    ...(key !== undefined && key !== false ? { key } : {}),
    ...(savedAs !== undefined ? { savedAs } : {}),
    ...(meta !== undefined ? { meta } : {}),
    ...(schema.type === 'number' && schema.props.big ? { big: true } : {}),
    ...(transform !== undefined
      ? {
          transform: isSerializableTransformer(transform)
            ? transform.toJSON()
            : { transformerId: 'custom' }
        }
      : {}),
    ...defaultsDTO
    // We need to cast as `.enum` is not coupled to `.type`
  } as PrimitiveSchemaDTO

  if (props.enum) {
    switch (schema.type) {
      case 'binary': {
        // @ts-ignore type inference can be improved here
        attrDTO.enum = (props.enum as Uint8Array[]).map(binaryToBase64)
        break
      }
      case 'number': {
        // @ts-ignore type inference can be improved here
        attrDTO.enum = props.enum.map(value => (isBigInt(value) ? value.toString() : value))
        break
      }
      default:
        // @ts-ignore type inference can be improved here
        attrDTO.enum = props.enum
    }
  }

  return attrDTO
}
