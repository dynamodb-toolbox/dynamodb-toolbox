import type { ComposeLeft } from 'hotscript'

import type {
  ITransformerDTO,
  SerializableTransformer,
  Transformer,
  TypedTransformer
} from './transformer.js'
import type { JSONSchemaModifierRec, TransformerDTORec, TypeModifierRec } from './types.js'
import { isSerializableTransformer } from './utils.js'

/**
 * Transformer that composes a sequence of transformers, encoding left-to-right.
 */
export class Pipe<TRANSFORMERS extends Transformer[] = Transformer[]> implements TypedTransformer<
  ReturnType<TRANSFORMERS[0]['decode']>,
  Parameters<TRANSFORMERS[0]['encode']>[0],
  ReturnType<LastTransformer<TRANSFORMERS>['encode']>,
  ComposeLeft<TypeModifierRec<TRANSFORMERS>>
> {
  // @ts-expect-error
  _typeModifier: ComposeLeft<TypeModifierRec<TRANSFORMERS>>
  // @ts-expect-error
  _jsonSchemaModifier: ComposeLeft<JSONSchemaModifierRec<TRANSFORMERS>>

  transformerId: 'pipe'
  transformers: TRANSFORMERS

  /**
   * Create a `Pipe` composing the given transformers in order.
   */
  constructor(transformers: TRANSFORMERS) {
    this.transformerId = 'pipe'
    this.transformers = transformers
  }

  /**
   * Encode a value with each transformer in order.
   */
  encode(
    decoded: Parameters<TRANSFORMERS[0]['encode']>[0]
  ): ReturnType<LastTransformer<TRANSFORMERS>['encode']> {
    return this.transformers.reduce<unknown>(
      (value, transformer) => transformer.encode(value),
      decoded
    ) as ReturnType<LastTransformer<TRANSFORMERS>['encode']>
  }

  /**
   * Decode a value with each transformer in reverse order.
   */
  decode(
    encoded: ReturnType<LastTransformer<TRANSFORMERS>['encode']>
  ): ReturnType<TRANSFORMERS[0]['decode']> {
    return this.transformers.reduceRight<unknown>(
      (value, transformer) => transformer.decode(value),
      encoded
    ) as ReturnType<TRANSFORMERS[0]['decode']>
  }

  /**
   * Apply the JSON Schema encoding of each transformer in order, skipping those without one.
   */
  encodeJSONSchema(decodedJSONSchema: Record<string, unknown>): Record<string, unknown> {
    return this.transformers.reduce(
      (jsonSchema, transformer) => transformer.encodeJSONSchema?.(jsonSchema) ?? jsonSchema,
      decodedJSONSchema
    )
  }

  /**
   * Append another transformer to this pipe, applied after the existing ones.
   */
  pipe<TRANSFORMER extends Transformer<ReturnType<LastTransformer<TRANSFORMERS>['encode']>>>(
    transformer: TRANSFORMER
  ): Piped<[...TRANSFORMERS, TRANSFORMER]> {
    return pipe(...this.transformers, transformer)
  }
}

/**
 * `Pipe` of serializable transformers that can itself be serialized to a DTO.
 */
export class SerializablePipe<
  TRANSFORMERS extends SerializableTransformer[] = SerializableTransformer[]
>
  extends Pipe<TRANSFORMERS>
  implements
    SerializableTransformer<
      ReturnType<TRANSFORMERS[0]['decode']>,
      Parameters<TRANSFORMERS[0]['encode']>[0],
      ReturnType<LastTransformer<TRANSFORMERS>['encode']>,
      ComposeLeft<TypeModifierRec<TRANSFORMERS>>,
      PipeDTO<TransformerDTORec<TRANSFORMERS>>
    >
{
  /**
   * Create a `SerializablePipe` composing the given serializable transformers.
   */
  constructor(transformers: TRANSFORMERS) {
    super(transformers)
  }

  /**
   * Serialize this pipe and its transformers to a DTO.
   */
  toJSON() {
    return {
      transformerId: this.transformerId,
      transformers: this.transformers.map(transformer => transformer.toJSON())
    } as PipeDTO<TransformerDTORec<TRANSFORMERS>>
  }
}

/**
 * DTO describing a `SerializablePipe`, holding its transformers' DTOs.
 */
export interface PipeDTO<TRANSFORMER_DTOS extends ITransformerDTO[] = ITransformerDTO[]> {
  transformerId: 'pipe'
  transformers: TRANSFORMER_DTOS
}

type LastTransformer<TRANSFORMERS extends Transformer[]> = TRANSFORMERS extends [
  infer TRANSFORMERS_HEAD,
  ...infer TRANSFORMERS_TAIL
]
  ? TRANSFORMERS_HEAD extends Transformer
    ? TRANSFORMERS_TAIL extends [Transformer, ...Transformer[]]
      ? LastTransformer<TRANSFORMERS_TAIL>
      : TRANSFORMERS_HEAD
    : never
  : TRANSFORMERS[0]

/**
 * Resolve the pipe type for a tuple of transformers (`SerializablePipe` when all are serializable).
 */
export type Piped<TRANSFORMERS extends Transformer[]> =
  TRANSFORMERS extends SerializableTransformer[]
    ? SerializablePipe<TRANSFORMERS>
    : Pipe<TRANSFORMERS>

type Piper = <TRANSFORMERS extends Transformer[]>(
  ...transformers: TRANSFORMERS
) => Piped<TRANSFORMERS>

/**
 * Compose transformers into a single pipe applied left-to-right on encode.
 */
export const pipe: Piper = <TRANSFORMERS extends Transformer[]>(...transformers: TRANSFORMERS) =>
  (transformers.every(isSerializableTransformer)
    ? new SerializablePipe(transformers)
    : new Pipe(transformers)) as Piped<TRANSFORMERS>
