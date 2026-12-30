import type { Objects, Strings } from 'hotscript'

import type { Piped } from './pipe.js'
import { pipe } from './pipe.js'
import type { JSONSchemaEncoder, SerializableTransformer, Transformer } from './transformer.js'

/**
 * DTO describing a `Trimmer` transformer.
 */
export interface TrimmerDTO {
  transformerId: 'trim'
}

/**
 * Transformer that trims leading and trailing whitespace when encoding a string.
 */
export class Trimmer
  implements
    SerializableTransformer<string, string, string, Strings.Trim, TrimmerDTO>,
    JSONSchemaEncoder<Objects.Update<'type', 'string'>>
{
  // @ts-expect-error
  _typeModifier: Strings.Trim
  // @ts-expect-error
  _jsonSchemaModifier: Objects.Update<'type', 'string'>
  transformerId: 'trim'

  constructor() {
    this.transformerId = 'trim'
  }

  /**
   * Trim whitespace from both ends of the decoded string.
   */
  encode(decoded: string): string {
    return decoded.trim()
  }

  /**
   * Return the encoded string unchanged (trimming is not reversible).
   */
  decode(encoded: string): string {
    return encoded
  }

  /**
   * Set the `type` of the decoded value's JSON Schema to `string`.
   */
  encodeJSONSchema(decodedJSONSchema: Record<string, unknown>): Record<string, unknown> {
    return { ...decodedJSONSchema, type: 'string' }
  }

  /**
   * Serialize this transformer to its DTO.
   */
  toJSON() {
    return {
      transformerId: this.transformerId
    }
  }

  /**
   * Chain this transformer with another, applied after it.
   */
  pipe<TRANSFORMER extends Transformer<string>>(
    transformer: TRANSFORMER
  ): Piped<[this, TRANSFORMER]> {
    return pipe(this, transformer)
  }
}

type Trim = () => Trimmer

/**
 * Create a `Trimmer` transformer that trims whitespace from strings.
 */
export const trim: Trim = () => new Trimmer()
