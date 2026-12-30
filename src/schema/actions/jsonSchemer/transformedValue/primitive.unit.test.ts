import type { A } from 'ts-toolbelt'

import { binary, boolean, item, nul, number, record, set, string } from '~/schema/index.js'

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
})
