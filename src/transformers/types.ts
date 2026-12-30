import type { Constant, Fn, Identity } from 'hotscript'

import type {
  ITransformerDTO,
  JSONSchemaEncoder,
  SerializableTransformer,
  Transformer,
  TypedTransformer
} from './transformer.js'

/**
 * Extract the type-level modifier applied by a `Transformer` to its value.
 */
export type TypeModifier<TRANSFORMER extends Transformer> = TRANSFORMER extends TypedTransformer
  ? TRANSFORMER['_typeModifier']
  : Constant<ReturnType<TRANSFORMER['encode']>>

/**
 * Extract the type-level modifiers applied by a tuple of `Transformer`s.
 */
export type TypeModifierRec<
  TRANSFORMERS extends Transformer[],
  FNS extends Fn[] = []
> = TRANSFORMERS extends [infer TRANSFORMERS_HEAD, ...infer TRANSFORMERS_TAIL]
  ? TRANSFORMERS_HEAD extends Transformer
    ? TRANSFORMERS_TAIL extends Transformer[]
      ? TypeModifierRec<TRANSFORMERS_TAIL, [...FNS, TypeModifier<TRANSFORMERS_HEAD>]>
      : never
    : never
  : FNS

/**
 * Extract the type-level modifier applied by a `Transformer` to the JSON Schema of its value.
 */
export type JSONSchemaModifier<TRANSFORMER extends Transformer> =
  TRANSFORMER extends JSONSchemaEncoder
    ? TRANSFORMER['_jsonSchemaModifier']
    : TRANSFORMER extends { encodeJSONSchema: (...args: any[]) => unknown }
      ? Constant<ReturnType<TRANSFORMER['encodeJSONSchema']>>
      : Identity

/**
 * Extract the type-level modifiers applied by a tuple of `Transformer`s to the JSON Schema of their value.
 */
export type JSONSchemaModifierRec<
  TRANSFORMERS extends Transformer[],
  FNS extends Fn[] = []
> = TRANSFORMERS extends [infer TRANSFORMERS_HEAD, ...infer TRANSFORMERS_TAIL]
  ? TRANSFORMERS_HEAD extends Transformer
    ? TRANSFORMERS_TAIL extends Transformer[]
      ? JSONSchemaModifierRec<TRANSFORMERS_TAIL, [...FNS, JSONSchemaModifier<TRANSFORMERS_HEAD>]>
      : never
    : never
  : FNS

/**
 * Extract the DTO type produced by a `SerializableTransformer`.
 */
export type TransformerDTO<TRANSFORMER extends SerializableTransformer> = ReturnType<
  TRANSFORMER['toJSON']
>

/**
 * Extract the DTO types produced by a tuple of `SerializableTransformer`s.
 */
export type TransformerDTORec<
  TRANSFORMERS extends SerializableTransformer[],
  DTOS extends ITransformerDTO[] = []
> = TRANSFORMERS extends [infer TRANSFORMERS_HEAD, ...infer TRANSFORMERS_TAIL]
  ? TRANSFORMERS_HEAD extends SerializableTransformer
    ? TRANSFORMERS_TAIL extends SerializableTransformer[]
      ? TransformerDTORec<TRANSFORMERS_TAIL, [...DTOS, TransformerDTO<TRANSFORMERS_HEAD>]>
      : never
    : never
  : DTOS
