import type { A } from 'ts-toolbelt'

import { any } from '~/schema/index.js'
import { jsonStringify } from '~/transformers/jsonStringify.js'
import { prefix } from '~/transformers/prefix.js'

import { JSONSchemer } from '../jsonSchemer.js'

describe('jsonSchemer - transformedAny', () => {
  test('describes the values encoded by off-the-shelf transformers', () => {
    const stringified = any().transform(jsonStringify()).build(JSONSchemer).transformedValueSchema()

    const assertStringified: A.Equals<typeof stringified, { type: 'string' }> = 1
    assertStringified

    expect(stringified).toStrictEqual({ type: 'string' })

    const piped = any()
      .transform(jsonStringify().pipe(prefix('PRE')))
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertPiped: A.Equals<typeof piped, { type: 'string' }> = 1
    assertPiped

    expect(piped).toStrictEqual({ type: 'string' })
  })

  test('provides metadata to the encoder', () => {
    const JSONSchema = any()
      .meta({ title: 'Title' })
      .transform(jsonStringify())
      .build(JSONSchemer)
      .transformedValueSchema()

    const assertJSONSchema: A.Equals<typeof JSONSchema, { title: 'Title'; type: 'string' }> = 1
    assertJSONSchema

    expect(JSONSchema).toStrictEqual({ title: 'Title', type: 'string' })
  })
})
