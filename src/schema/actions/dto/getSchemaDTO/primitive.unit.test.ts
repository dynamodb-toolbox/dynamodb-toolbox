import { fromSchemaDTO } from '~/schema/actions/fromDTO/fromSchemaDTO/index.js'
import { binary, number, string } from '~/schema/index.js'
import { prefix } from '~/transformers/prefix.js'

import { getPrimitiveSchemaDTO } from './primitive.js'

describe('getPrimitiveSchemaDTO', () => {
  test('correctly exports attribute', () => {
    const attr = string()

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({ type: 'string' })
  })

  test('correctly exports required attribute', () => {
    const attr = string().required('always')

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({ type: 'string', required: 'always' })
  })

  test('correctly exports key attribute', () => {
    const attr = string().key()

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({
      type: 'string',
      required: 'always',
      key: true
    })
  })

  test('correctly exports hidden attribute', () => {
    const attr = string().hidden()

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({ type: 'string', hidden: true })
  })

  test('correctly exports renamed attribute', () => {
    const attr = string().savedAs('foo')

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({ type: 'string', savedAs: 'foo' })
  })

  test('correctly exports enumed attribute', () => {
    const str = string().enum('foo', 'bar')
    expect(getPrimitiveSchemaDTO(str)).toStrictEqual({ type: 'string', enum: ['foo', 'bar'] })

    const bin = binary().enum(new Uint8Array([1, 2, 3]), new Uint8Array([4, 5, 6]))

    expect(getPrimitiveSchemaDTO(bin)).toStrictEqual({ type: 'binary', enum: ['AQID', 'BAUG'] })

    // Invalid UTF-8, then multi-byte UTF-8
    const nonASCII = binary().enum(new Uint8Array([255, 128, 0]), new Uint8Array([195, 169]))

    expect(getPrimitiveSchemaDTO(nonASCII)).toStrictEqual({
      type: 'binary',
      enum: ['/4AA', 'w6k=']
    })
    expect(fromSchemaDTO(getPrimitiveSchemaDTO(nonASCII)).props).toMatchObject({
      enum: [new Uint8Array([255, 128, 0]), new Uint8Array([195, 169])]
    })
  })

  test('correctly exports big number attribute', () => {
    expect(getPrimitiveSchemaDTO(number().big())).toStrictEqual({ type: 'number', big: true })

    expect(getPrimitiveSchemaDTO(number().big().enum(1, BigInt(2)))).toStrictEqual({
      type: 'number',
      big: true,
      enum: [1, '2']
    })
  })

  test('correctly exports transformed attribute (with transformer DTO)', () => {
    const attr = string().transform(prefix('PREFIX'))

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({
      type: 'string',
      transform: { transformerId: 'prefix', delimiter: '#', prefix: 'PREFIX' }
    })
  })

  test('correctly exports transformed attribute (custom transformer)', () => {
    const attr = string().transform({ encode: () => 'a', decode: () => 'b' })

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({
      type: 'string',
      transform: { transformerId: 'custom' }
    })
  })

  test('correctly exports defaulted attribute', () => {
    const attr = string().default('foo')

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({
      type: 'string',
      putDefault: { defaulterId: 'value', value: 'foo' }
    })
  })

  test('correctly exports defaulted attribute (custom default)', () => {
    const attr = string().default(() => 'foo')

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({
      type: 'string',
      putDefault: { defaulterId: 'custom' }
    })
  })

  test('correctly exports meta attribute', () => {
    const attr = string().meta({
      title: 'Title',
      description: 'Desc',
      examples: ['foo'],
      other: 'field'
    })

    expect(getPrimitiveSchemaDTO(attr)).toStrictEqual({
      type: 'string',
      meta: { title: 'Title', description: 'Desc', examples: ['foo'], other: 'field' }
    })
  })
})
