import type { A } from 'ts-toolbelt'

import { map, number, string } from '~/schema/index.js'

import { JSONSchemer } from '../jsonSchemer.js'

describe('jsonSchemer - transformedMap', () => {
  test('renames nested attributes according to savedAs', () => {
    const JSONSchema = map({
      renamed: string().savedAs('_r'),
      optional: number().optional().savedAs('_o'),
      nested: map({ deep: string().savedAs('_d') })
    })
      .build(JSONSchemer)
      .transformedValueSchema()

    type Expected = {
      type: 'object'
      properties: {
        _r: { type: 'string' }
        _o: { type: 'number' }
        nested: { type: 'object'; properties: { _d: { type: 'string' } }; required: '_d'[] }
      }
      required: ('_r' | 'nested')[]
    }

    const assertJSONSchema: A.Equals<typeof JSONSchema, Expected> = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({
      type: 'object',
      properties: {
        _r: { type: 'string' },
        _o: { type: 'number' },
        nested: { type: 'object', properties: { _d: { type: 'string' } }, required: ['_d'] }
      },
      required: ['_r', 'nested']
    })
  })
})
