import type { A } from 'ts-toolbelt'

import {
  any,
  anyOf,
  boolean,
  item,
  list,
  map,
  nul,
  number,
  record,
  set,
  string,
  tuple
} from '~/schema/index.js'

import { JSONSchemer } from '../jsonSchemer.js'

describe('jsonSchemer - transformedItem', () => {
  test('builds correct json schemas', () => {
    const mySchema = item({
      hidden: string().hidden(),
      optional: string().optional(),
      any: any(),
      boolean: boolean(),
      number: number(),
      string: string(),
      binary: string(),
      set: set(string()),
      list: list(string()),
      tuple: tuple(string(), number()),
      map: map({
        str: string(),
        num: number()
      }),
      record: record(string(), string()),
      anyOf: anyOf(nul(), string())
    }).meta({ title: 'Title', description: 'Desc', examples: ['ex'], custom: 'prop' })

    const JSONSchema = mySchema.build(JSONSchemer).transformedValueSchema()

    type ExpectedJSONSchema = {
      title: 'Title'
      description: 'Desc'
      examples: string[]
      type: 'object'
      properties: {
        hidden: { type: 'string' }
        optional: { type: 'string' }
        any: {}
        boolean: { type: 'boolean' }
        number: { type: 'number' }
        string: { type: 'string' }
        binary: { type: 'string' }
        set: {
          type: 'array'
          items: { type: 'string' }
          uniqueItems: true
        }
        list: {
          type: 'array'
          items: { type: 'string' }
        }
        tuple: {
          type: 'array'
          items: [{ type: 'string' }, { type: 'number' }]
          minItems: 2
          maxItems: 2
        }
        map: {
          type: 'object'
          properties: {
            str: { type: 'string' }
            num: { type: 'number' }
          }
          required: ('str' | 'num')[]
        }
        record: {
          type: 'object'
          propertyNames: { type: 'string' }
          additionalProperties: { type: 'string' }
        }
        anyOf: { anyOf: [{ type: 'null' }, { type: 'string' }] }
      }
      required: (
        | 'hidden'
        | 'any'
        | 'boolean'
        | 'number'
        | 'string'
        | 'binary'
        | 'set'
        | 'list'
        | 'tuple'
        | 'map'
        | 'record'
        | 'anyOf'
      )[]
    }

    const expectedJSONSchema: ExpectedJSONSchema = {
      title: 'Title',
      description: 'Desc',
      examples: ['ex'],
      type: 'object',
      properties: {
        hidden: { type: 'string' },
        optional: { type: 'string' },
        any: {},
        boolean: { type: 'boolean' },
        number: { type: 'number' },
        string: { type: 'string' },
        binary: { type: 'string' },
        set: {
          type: 'array',
          items: { type: 'string' },
          uniqueItems: true
        },
        list: {
          type: 'array',
          items: { type: 'string' }
        },
        tuple: {
          type: 'array',
          items: [{ type: 'string' }, { type: 'number' }],
          minItems: 2,
          maxItems: 2
        },
        map: {
          type: 'object',
          properties: {
            str: { type: 'string' },
            num: { type: 'number' }
          },
          required: ['str', 'num']
        },
        record: {
          type: 'object',
          propertyNames: { type: 'string' },
          additionalProperties: { type: 'string' }
        },
        anyOf: { anyOf: [{ type: 'null' }, { type: 'string' }] }
      },
      required: [
        'hidden',
        'any',
        'boolean',
        'number',
        'string',
        'binary',
        'set',
        'list',
        'tuple',
        'map',
        'record',
        'anyOf'
      ]
    }

    const assertJSONSchema: A.Equals<typeof JSONSchema, ExpectedJSONSchema> = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual(expectedJSONSchema)
  })

  test('builds correct json schemas for strict schemas', () => {
    const mySchema = item({
      map: map({ str: string() }).strict(),
      tuple: tuple(string(), number()).strict()
    }).strict()

    const JSONSchema = mySchema.build(JSONSchemer).transformedValueSchema()

    type ExpectedJSONSchema = {
      type: 'object'
      properties: {
        map: {
          type: 'object'
          properties: { str: { type: 'string' } }
          required: 'str'[]
          additionalProperties: false
        }
        tuple: {
          type: 'array'
          items: [{ type: 'string' }, { type: 'number' }]
          minItems: 2
          maxItems: 2
        }
      }
      required: ('map' | 'tuple')[]
      additionalProperties: false
    }

    const expectedJSONSchema: ExpectedJSONSchema = {
      type: 'object',
      properties: {
        map: {
          type: 'object',
          properties: { str: { type: 'string' } },
          required: ['str'],
          additionalProperties: false
        },
        tuple: {
          type: 'array',
          items: [{ type: 'string' }, { type: 'number' }],
          minItems: 2,
          maxItems: 2
        }
      },
      required: ['map', 'tuple'],
      additionalProperties: false
    }

    const assertJSONSchema: A.Equals<typeof JSONSchema, ExpectedJSONSchema> = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual(expectedJSONSchema)
  })
})
