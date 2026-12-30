---
title: Usage
---

# Transformers

Transformers allow modifying a primitive ([`string`](../9-string/index.md), [`number`](../8-number/index.md) etc.) or [`any`](../5-any/index.md) attribute value during the [transformation step](../18-actions/1-parse.md):

```ts
const PREFIX = 'POKEMON#'

const prefix = {
  // Updates the value during parsing
  encode: (input: string) => [PREFIX, input].join(''),
  // Updates the value back during formatting
  decode: (saved: string) => saved.slice(PREFIX.length)
}

// Saves the prefixed value
const pokemonIdSchema = string().transform(prefix)
const pokemonIdSchema = string({ transform: prefix })
```

Some transformers are available off-the-shelf:

- [`prefix`](./2-prefix.md): Prefixes a `string` value
- [`suffix`](./3-suffix.md): Suffixes a `string` value
- [`trim`](./4-trim.md): Trims a `string` value
- [`jsonStringify`](./5-json-stringify.md): Applies `JSON.stringify` to any value
- [`pipe`](./6-pipe.md): Merge multiple transformers into a single transformer

When applicable, **we strongly recommend using those** instead of custom transformers as they are **type-safe** (using [`hotscript`](https://github.com/gvergnaud/hotscript)), [**serializable**](../18-actions/3-dto.md) and **chainable** using the `pipe(...)` method:

```ts
const transformer = jsonStringify()
  .pipe(prefix('PREFIX'))
  .pipe(suffix('SUFFIX'))

transformer.encode({ foo: 'bar' }) // => 'PREFIX#{"foo":"bar"}#SUFFIX'
```

:::note

If you need a new transformer, feel free to [open an issue](https://github.com/dynamodb-toolbox/dynamodb-toolbox/issues) or [submit a PR](https://github.com/dynamodb-toolbox/dynamodb-toolbox/pulls) 🤗

:::

## Type-safety

By default, the type of a transformed value is the return type of `encode`. Literal types are lost along the way:

```ts
const upperCase = {
  encode: (input: string) => input.toUpperCase(),
  decode: (saved: string) => saved.toLowerCase()
}

const pokeTypeSchema = string()
  .enum('fire', 'water')
  .transform(upperCase)

type Saved = TransformedValue<typeof pokeTypeSchema>
// => string 🙁
```

To keep them, implement `TypedTransformer` and describe the transformation with a [`hotscript`](https://github.com/gvergnaud/hotscript) type-level function as `_typeModifier`. It only exists at the type level, so use `declare` to keep it out of the runtime:

```ts
import type { Strings } from 'hotscript'
import type { TypedTransformer } from 'dynamodb-toolbox/transformers'

class UpperCaser implements TypedTransformer<
  string,
  string,
  string,
  Strings.Uppercase
> {
  declare _typeModifier: Strings.Uppercase

  encode(input: string) {
    return input.toUpperCase()
  }

  decode(saved: string) {
    return saved.toLowerCase()
  }
}

const pokeTypeSchema = string()
  .enum('fire', 'water')
  .transform(new UpperCaser())

type Saved = TransformedValue<typeof pokeTypeSchema>
// => 'FIRE' | 'WATER' 🙌
```

If `hotscript` doesn't provide the function you need, write your own by extending `Fn`. The input type is available as `this['arg0']`:

```ts
import type { Fn } from 'hotscript'

interface AppendVersion extends Fn {
  return: `${Extract<this['arg0'], string>}#v1`
}
```

:::caution

Type modifiers are not checked against the runtime code: make sure that they describe what it actually does.

:::

## JSON Schema

Custom transformers can also provide an `encodeJSONSchema` function, used in the [JSON Schema](../18-actions/6-json-schemer.md#transformedvalueschema) of the transformed value:

```ts
const jsonify = {
  encode: (input: number) => JSON.stringify(input),
  decode: (saved: string): number => JSON.parse(saved),
  encodeJSONSchema: (
    jsonSchema: Record<string, unknown>
  ) => ({
    ...jsonSchema,
    type: 'string'
  })
}
```

:::note

`encodeJSONSchema` receives the [metadata](../18-actions/6-json-schemer.md#metadata) and `enum` values of the schema (already encoded with `encode`). Make sure to spread the received JSON Schema to keep them.

:::

As with `encode`, the resulting type is the return type of `encodeJSONSchema` by default. For a more precise type, implement `JSONSchemaEncoder` and provide a `_jsonSchemaModifier`:

```ts
import type { Objects } from 'hotscript'
import type { JSONSchemaEncoder } from 'dynamodb-toolbox/transformers'

type SetType = Objects.Update<'type', 'string'>

class JSONSchemaUpperCaser
  extends UpperCaser
  implements JSONSchemaEncoder<SetType>
{
  declare _jsonSchemaModifier: SetType

  encodeJSONSchema(jsonSchema: Record<string, unknown>) {
    return { ...jsonSchema, type: 'string' }
  }
}

const jsonSchema = string()
  .enum('fire', 'water')
  .transform(new JSONSchemaUpperCaser())
  .build(JSONSchemer)
  .transformedValueSchema()
// => { type: 'string', enum: ['FIRE', 'WATER'] }
```
