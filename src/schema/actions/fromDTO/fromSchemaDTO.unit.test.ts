import type { ItemSchemaDTO } from '~/schema/actions/dto/index.js'
import { JSONSchemer } from '~/schema/actions/jsonSchemer/index.js'
import {
  AnyOfSchema,
  BinarySchema,
  BooleanSchema,
  ItemSchema,
  ListSchema,
  MapSchema,
  NullSchema,
  NumberSchema,
  RecordSchema,
  SetSchema,
  StringSchema,
  TupleSchema
} from '~/schema/index.js'

import { fromSchemaDTO } from './fromSchemaDTO/index.js'

describe('fromDTO - schema', () => {
  test('creates correct schema', () => {
    const schemaDTO: ItemSchemaDTO = {
      type: 'item',
      attributes: {
        null: { type: 'null' },
        boolean: { type: 'boolean', key: true },
        number: { type: 'number', enum: [0, 1, 2] },
        str: { type: 'string', required: 'always' },
        binary: { type: 'binary', savedAs: '_b', enum: ['AQID', 'BAUG'] },
        set: { type: 'set', elements: { type: 'string' } },
        list: { type: 'list', elements: { type: 'number' } },
        map: {
          type: 'map',
          attributes: {
            str: { type: 'string' },
            num: { type: 'number' }
          }
        },
        record: {
          type: 'record',
          keys: { type: 'string', enum: ['a', 'b', 'c'] },
          elements: { type: 'string' }
        },
        anyOf: {
          type: 'anyOf',
          elements: [{ type: 'string' }, { type: 'null' }]
        }
      }
    }

    const importedSchema = fromSchemaDTO(schemaDTO)

    expect(importedSchema).toBeInstanceOf(ItemSchema)
    const { attributes } = importedSchema as ItemSchema

    expect(attributes.null).toBeInstanceOf(NullSchema)

    expect(attributes.boolean).toBeInstanceOf(BooleanSchema)
    const boolean = attributes.boolean as BooleanSchema
    expect(boolean.props.key).toBe(true)

    expect(attributes.number).toBeInstanceOf(NumberSchema)
    const number = attributes.number as NumberSchema
    expect(number.props.enum).toStrictEqual([0, 1, 2])

    expect(attributes.str).toBeInstanceOf(StringSchema)
    const str = attributes.str as StringSchema
    expect(str.props.required).toBe('always')

    expect(attributes.binary).toBeInstanceOf(BinarySchema)
    const binary = attributes.binary as BinarySchema
    expect(binary.props.savedAs).toBe('_b')
    expect(binary.props.enum).toStrictEqual([new Uint8Array([1, 2, 3]), new Uint8Array([4, 5, 6])])

    expect(attributes.set).toBeInstanceOf(SetSchema)
    const set = attributes.set as SetSchema
    expect(set.elements.type).toBe('string')

    expect(attributes.list).toBeInstanceOf(ListSchema)
    const list = attributes.list as ListSchema
    expect(list.elements.type).toBe('number')

    expect(attributes.map).toBeInstanceOf(MapSchema)
    const map = attributes.map as MapSchema
    expect(map.attributes.str?.type).toBe('string')
    expect(map.attributes.num?.type).toBe('number')

    expect(attributes.record).toBeInstanceOf(RecordSchema)
    const record = attributes.record as RecordSchema
    expect(record.keys.type).toBe('string')
    expect(record.keys.props.enum).toStrictEqual(['a', 'b', 'c'])
    expect(record.elements.type).toBe('string')

    expect(attributes.anyOf).toBeInstanceOf(AnyOfSchema)
    const anyOf = attributes.anyOf as AnyOfSchema
    expect(anyOf.elements).toHaveLength(2)
    expect(anyOf.elements[0]?.type).toBe('string')
    expect(anyOf.elements[1]?.type).toBe('null')
  })

  test('rebuilds a strict tuple', () => {
    const schemaDTO: ItemSchemaDTO = {
      type: 'item',
      attributes: {
        tuple: { type: 'tuple', elements: [{ type: 'string' }], strict: true }
      }
    }

    const { attributes } = fromSchemaDTO(schemaDTO) as ItemSchema

    expect(attributes.tuple).toBeInstanceOf(TupleSchema)
    expect((attributes.tuple as TupleSchema).props.strict).toBe(true)
  })

  test('drops custom transformers of all primitives', () => {
    const transform = { transformerId: 'custom' } as const
    const schema = fromSchemaDTO({
      type: 'item',
      attributes: {
        null: { type: 'null', transform },
        boolean: { type: 'boolean', enum: [true], transform },
        number: { type: 'number', enum: [1], transform },
        string: { type: 'string', enum: ['foo'], transform },
        binary: { type: 'binary', enum: ['AQID'], transform },
        piped: {
          type: 'boolean',
          enum: [true],
          transform: { transformerId: 'pipe', transformers: [transform] }
        }
      }
    }) as ItemSchema

    for (const attribute of Object.values(schema.attributes)) {
      expect(attribute.props).not.toHaveProperty('transform')
    }

    expect(new JSONSchemer(schema).transformedValueSchema().properties).toStrictEqual({
      null: { type: 'null' },
      boolean: { type: 'boolean', enum: [true] },
      number: { type: 'number', enum: [1] },
      string: { type: 'string', enum: ['foo'] },
      binary: { type: 'string', enum: ['AQID'] },
      piped: { type: 'boolean', enum: [true] }
    })
  })

  test('rebuilds serializable transformers of non-string primitives', () => {
    const schema = fromSchemaDTO({
      type: 'item',
      attributes: {
        boolean: {
          type: 'boolean',
          enum: [true],
          transform: { transformerId: 'pipe', transformers: [{ transformerId: 'jsonStringify' }] }
        }
      }
    }) as ItemSchema

    expect(new JSONSchemer(schema).transformedValueSchema().properties).toStrictEqual({
      boolean: { type: 'string', enum: ['true'] }
    })
  })

  test('only rebuilds bigint enums of big numbers', () => {
    const schema = fromSchemaDTO({
      type: 'item',
      attributes: {
        number: { type: 'number', enum: [1, '2'] },
        big: { type: 'number', big: true, enum: [1, '2'] }
      }
    }) as ItemSchema

    expect((schema.attributes.number as NumberSchema).props.enum).toStrictEqual([1, 2])
    expect((schema.attributes.big as NumberSchema).props.enum).toStrictEqual([1, BigInt(2)])
    expect(() => schema.check()).not.toThrow()

    const { properties } = new JSONSchemer(schema).transformedValueSchema()
    expect(JSON.parse(JSON.stringify(properties))).toStrictEqual({
      number: { type: 'number', enum: [1, 2] },
      big: { type: ['number', 'string'], enum: [1, '2'] }
    })
  })
})
