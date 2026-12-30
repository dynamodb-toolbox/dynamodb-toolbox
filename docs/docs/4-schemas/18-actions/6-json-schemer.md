---
title: JSONSchemer
sidebar_custom_props:
  sidebarActionType: util
---

# JSONSchemer

Transpiles a DynamoDB-Toolbox schema into a standard [JSON Schema](https://json-schema.org/) describing its **formatted** (i.e. read) or **transformed** (i.e. saved) value.

This is useful for OpenAPI specs, form generation, LLM/MCP tool definitions, or any tooling that consumes JSON Schema.

Like the [`ZodSchemer`](./5-zod-schemer.md), the **transpilation itself is type-safe**, which means the **resulting JSON Schema type can be introspected** and **type inference is preserved**:

```ts
import { JSONSchemer } from 'dynamodb-toolbox/schema/actions/jsonSchemer'

const pokemonSchema = item({
  pokemonId: string(),
  level: number(),
  pokeType: string()
    .enum('fire', 'water', 'grass')
    .optional()
})

const jsonSchema = pokemonSchema
  .build(JSONSchemer)
  .formattedValueSchema()
// =>
// {
//   type: 'object',
//   properties: {
//     pokemonId: { type: 'string' },
//     level: { type: 'number' },
//     pokeType: { type: 'string', enum: ['fire', 'water', 'grass'] }
//   },
//   required: ['pokemonId', 'level']
// }
```

:::note

`formattedValueSchema` describes the **formatted value**, so it mirrors what the [`Formatter`](./2-format.md) action returns (not the raw saved shape). [`hidden`](../9-string/index.md#hidden) attributes are stripped, and [`optional`](../9-string/index.md#required) attributes are excluded from `required`.

:::

## Methods

### `formattedValueSchema()`

<p style={{ marginTop: '-15px' }}><i><code>() => FormattedValueJSONSchema&lt;SCHEMA&gt;</code></i></p>

Returns the JSON Schema of the schema's formatted value:

```ts
const jsonSchema = pokemonSchema
  .build(JSONSchemer)
  .formattedValueSchema()
```

Only attributes that appear in the formatted value are included. `item` and `map` schemas produce `type: 'object'` (with `additionalProperties: false` when [`strict`](../14-item/index.md#strict)), `list`/`set` produce `type: 'array'`, `tuple` produces `type: 'array'` with `minItems`/`maxItems` set to its arity, `record` produces `type: 'object'` with `propertyNames`/`additionalProperties`, and [`anyOf`](../17-anyOf/index.md) produces an `anyOf` union.

[`enum`](../9-string/index.md#enum) values of primitive schemas are emitted as the `enum` keyword. Values that JSON cannot represent are converted to strings:

- `binary` values are encoded in base64
- `bigint` values are stringified, in which case `type` is `['number', 'string']`

### `transformedValueSchema()`

<p style={{ marginTop: '-15px' }}><i><code>() => TransformedValueJSONSchema&lt;SCHEMA&gt;</code></i></p>

Returns the JSON Schema of the schema's transformed value, i.e. as saved in DynamoDB. `hidden` attributes are included, attributes are renamed according to [`savedAs`](../9-string/index.md#savedas), and [transformers](../19-transformers/1-usage.md) are applied:

```ts
const pokemonSchema = item({
  pokemonId: string().savedAs('pk'),
  pokeType: string()
    .enum('fire', 'water')
    .transform(prefix('TYPE'))
})

const jsonSchema = pokemonSchema
  .build(JSONSchemer)
  .transformedValueSchema()
// =>
// {
//   type: 'object',
//   properties: {
//     pk: { type: 'string' },
//     pokeType: { type: 'string', enum: ['TYPE#fire', 'TYPE#water'] }
//   },
//   required: ['pk', 'pokeType']
// }
```

:::caution

Custom transformers must provide an [`encodeJSONSchema`](../19-transformers/1-usage.md#json-schema) to set the `type` of the encoded value. Otherwise, only the metadata and encoded `enum` values are emitted.

:::

## Metadata

The [`meta`](../9-string/index.md#meta) `title`, `description` and `examples` keys are emitted as the corresponding JSON Schema keywords:

```ts
const levelSchema = number().meta({
  title: 'Level',
  description: 'The Pokémon level',
  examples: [42]
})

const jsonSchema = levelSchema
  .build(JSONSchemer)
  .formattedValueSchema()
// =>
// {
//   type: 'number',
//   title: 'Level',
//   description: 'The Pokémon level',
//   examples: [42]
// }
```
