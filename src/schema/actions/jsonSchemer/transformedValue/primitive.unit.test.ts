import type { Objects, Strings } from 'hotscript'
import type { A } from 'ts-toolbelt'

import { binary, boolean, item, nul, number, record, set, string } from '~/schema/index.js'
import { jsonStringify } from '~/transformers/jsonStringify.js'
import { pipe } from '~/transformers/pipe.js'
import { prefix } from '~/transformers/prefix.js'
import { suffix } from '~/transformers/suffix.js'
import type { JSONSchemaEncoder, TypedTransformer } from '~/transformers/transformer.js'
import { trim } from '~/transformers/trim.js'

import { JSONSchemer } from '../jsonSchemer.js'

describe('jsonSchemer - transformedPrimitive', () => {
  test('exposes enums', () => {
    const mySchema = item({
      string: string().enum('foo', 'bar').meta({ title: 'Title' }),
      number: number().enum(1, 2),
      boolean: boolean().enum(true),
      null: nul().const(null),
      const: string().const('foo'),
      set: set(string().enum('foo', 'bar')),
      record: record(string().enum('foo', 'bar'), number())
    })

    const JSONSchema = mySchema.build(JSONSchemer).transformedValueSchema()

    type ExpectedProperties = {
      string: { title: string; type: 'string'; enum: ['foo', 'bar'] }
      number: { type: 'number'; enum: [1, 2] }
      boolean: { type: 'boolean'; enum: [true] }
      null: { type: 'null'; enum: [null] }
      const: { type: 'string'; enum: ['foo'] }
      set: { type: 'array'; items: { type: 'string'; enum: ['foo', 'bar'] }; uniqueItems: true }
      record: {
        type: 'object'
        propertyNames: { type: 'string'; enum: ['foo', 'bar'] }
        additionalProperties: { type: 'number' }
      }
    }

    const expectedProperties: ExpectedProperties = {
      string: { title: 'Title', type: 'string', enum: ['foo', 'bar'] },
      number: { type: 'number', enum: [1, 2] },
      boolean: { type: 'boolean', enum: [true] },
      null: { type: 'null', enum: [null] },
      const: { type: 'string', enum: ['foo'] },
      set: { type: 'array', items: { type: 'string', enum: ['foo', 'bar'] }, uniqueItems: true },
      record: {
        type: 'object',
        propertyNames: { type: 'string', enum: ['foo', 'bar'] },
        additionalProperties: { type: 'number' }
      }
    }

    const assertProperties: A.Equals<(typeof JSONSchema)['properties'], ExpectedProperties> = 1
    assertProperties

    expect(JSONSchema.properties).toStrictEqual(expectedProperties)
  })

  test('encodes binary enums as base64 strings', () => {
    const JSONSchema = binary()
      // Not valid UTF-8
      .enum(new Uint8Array([1, 2, 3]), new Uint8Array([255, 128, 0]), new Uint8Array())
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertJSONSchema: A.Equals<
      typeof JSONSchema,
      { type: 'string'; enum: [string, string, string] }
    > = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({ type: 'string', enum: ['AQID', '/4AA', ''] })
  })

  test('stringifies bigint enums', () => {
    const JSONSchema = number()
      .big()
      .enum(1, BigInt('9007199254740993'))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertJSONSchema: A.Equals<
      typeof JSONSchema,
      { type: ['number', 'string']; enum: [1, `${bigint}`] }
    > = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({
      type: ['number', 'string'],
      enum: [1, '9007199254740993']
    })
  })

  test('keeps the number type of big enums without bigints', () => {
    const JSONSchema = number().big().enum(1, 2).build(JSONSchemer).transformedValueSchema()

    const assertJSONSchema: A.Equals<typeof JSONSchema, { type: 'number'; enum: [1, 2] }> = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({ type: 'number', enum: [1, 2] })
  })

  const addOne = {
    encode: (decoded: number) => decoded + 1,
    decode: (encoded: number) => encoded - 1
  }

  test('describes the values encoded by off-the-shelf transformers', () => {
    const mySchema = item({
      prefixed: string().enum('foo', 'bar').transform(prefix('PRE')),
      suffixed: string().enum('foo').transform(suffix('SUF')),
      trimmed: string().enum(' foo ').transform(trim()),
      record: record(string().enum('foo').transform(prefix('PRE')), number())
    })

    const { properties } = mySchema.build(JSONSchemer).transformedValueSchema()

    type ExpectedProperties = {
      prefixed: { type: 'string'; enum: ['PRE#foo', 'PRE#bar'] }
      suffixed: { type: 'string'; enum: ['foo#SUF'] }
      trimmed: { type: 'string'; enum: ['foo'] }
      record: {
        type: 'object'
        propertyNames: { type: 'string'; enum: ['PRE#foo'] }
        additionalProperties: { type: 'number' }
      }
    }

    const assertProperties: A.Equals<typeof properties, ExpectedProperties> = 1
    assertProperties

    expect(properties).toStrictEqual({
      prefixed: { type: 'string', enum: ['PRE#foo', 'PRE#bar'] },
      suffixed: { type: 'string', enum: ['foo#SUF'] },
      trimmed: { type: 'string', enum: ['foo'] },
      record: {
        type: 'object',
        propertyNames: { type: 'string', enum: ['PRE#foo'] },
        additionalProperties: { type: 'number' }
      }
    })
  })

  test('provides metadata to the encoder', () => {
    const JSONSchema = string()
      .meta({ title: 'Title' })
      .enum('foo')
      .transform(prefix('PRE'))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertJSONSchema: A.Equals<
      typeof JSONSchema,
      { title: 'Title'; type: 'string'; enum: ['PRE#foo'] }
    > = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({ title: 'Title', type: 'string', enum: ['PRE#foo'] })
  })

  test('only describes metadata and encoded enum if the transformer has no encodeJSONSchema', () => {
    const toBytes = {
      encode: (decoded: number) => new Uint8Array([decoded]),
      decode: (encoded: Uint8Array) => encoded[0] as number
    }

    const binaries = number()
      .enum(1, 255)
      .transform(toBytes)
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertBinaries: A.Equals<typeof binaries, { enum: [string, string] }> = 1
    assertBinaries

    expect(binaries).toStrictEqual({ enum: ['AQ==', '/w=='] })

    const JSONSchema = number()
      .enum(1, 2)
      .meta({ title: 'Number' })
      .transform(addOne)
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertJSONSchema: A.Equals<
      typeof JSONSchema,
      { title: 'Number'; enum: [number, number] }
    > = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({ title: 'Number', enum: [2, 3] })
  })

  test('uses the description of custom transformers', () => {
    const toBytes = {
      encode: (decoded: number) => new Uint8Array([decoded]),
      decode: (encoded: Uint8Array) => encoded[0] as number,
      encodeJSONSchema: () => ({ type: 'string', contentEncoding: 'base64' }) as const
    }

    const JSONSchema = number()
      .enum(1, 255)
      .transform(toBytes)
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertJSONSchema: A.Equals<
      typeof JSONSchema,
      { readonly type: 'string'; readonly contentEncoding: 'base64' }
    > = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({
      type: 'string',
      contentEncoding: 'base64'
    })
  })

  test('skips piped transformers without encodeJSONSchema', () => {
    const described = number()
      .enum(1)
      .transform(pipe(addOne, jsonStringify()))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertDescribed: A.Equals<typeof described, { type: 'string'; enum: [string] }> = 1
    assertDescribed

    expect(described).toStrictEqual({ type: 'string', enum: ['2'] })

    const notDescribed = number()
      .enum(1)
      .transform(pipe(addOne, addOne))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertNotDescribed: A.Equals<typeof notDescribed, { enum: [number] }> = 1
    assertNotDescribed

    expect(notDescribed).toStrictEqual({ enum: [3] })
  })

  test('derives the JSON Schema from the previous one with a type modifier, through pipes', () => {
    type AddKeyword<KEYWORD extends string> = Objects.Update<KEYWORD, true>

    class Exclaimer<KEYWORD extends string>
      implements
        TypedTransformer<string, string, string, Strings.Append<'!'>>,
        JSONSchemaEncoder<AddKeyword<KEYWORD>>
    {
      declare _typeModifier: Strings.Append<'!'>
      declare _jsonSchemaModifier: AddKeyword<KEYWORD>

      constructor(readonly keyword: KEYWORD) {}

      encode(decoded: string) {
        return `${decoded}!`
      }

      decode(encoded: string) {
        return encoded.slice(0, -1)
      }

      encodeJSONSchema(jsonSchema: Record<string, unknown>) {
        return { ...jsonSchema, [this.keyword]: true }
      }
    }

    const alone = string()
      .enum('foo')
      .transform(new Exclaimer('a'))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertAlone: A.Equals<typeof alone, { enum: ['foo!']; a: true }> = 1
    assertAlone

    expect(alone).toStrictEqual({ enum: ['foo!'], a: true })

    const piped = string()
      .enum('foo')
      .transform(pipe(new Exclaimer('a'), new Exclaimer('b')))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertPiped: A.Equals<typeof piped, { enum: ['foo!!']; a: true; b: true }> = 1
    assertPiped

    expect(piped).toStrictEqual({ enum: ['foo!!'], a: true, b: true })

    const prefixed = string()
      .enum('foo')
      .transform(pipe(new Exclaimer('a'), prefix('PRE')))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertPrefixed: A.Equals<
      typeof prefixed,
      { type: 'string'; enum: ['PRE#foo!']; a: true }
    > = 1
    assertPrefixed

    expect(prefixed).toStrictEqual({ type: 'string', enum: ['PRE#foo!'], a: true })

    const withoutEnum = string()
      .transform(new Exclaimer('a'))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertWithoutEnum: A.Equals<typeof withoutEnum, { a: true }> = 1
    assertWithoutEnum

    expect(withoutEnum).toStrictEqual({ a: true })
  })
})
