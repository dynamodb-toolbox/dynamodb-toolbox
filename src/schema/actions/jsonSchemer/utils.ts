import type { Schema } from '~/schema/index.js'

/**
 * JSON Schema metadata (title, description, examples) carried by a schema.
 */
export type JSONSchemaMeta<SCHEMA extends Schema> = SCHEMA extends { props: { meta: infer META } }
  ? (META extends { title: infer TITLE } ? { title: TITLE } : unknown) &
      (META extends { description: infer DESCRIPTION } ? { description: DESCRIPTION } : unknown) &
      (META extends { examples: infer EXAMPLES } ? { examples: EXAMPLES } : unknown)
  : {}

/**
 * Extract a schema's JSON Schema metadata into a plain object.
 */
export const getJSONSchemaMeta = <SCHEMA extends Schema>({
  props: { meta }
}: SCHEMA): JSONSchemaMeta<SCHEMA> => {
  if (meta === undefined) {
    return {} as JSONSchemaMeta<SCHEMA>
  }

  const metaJSONSchema: Record<string, unknown> = {}

  if (meta.title !== undefined) {
    metaJSONSchema.title = meta.title
  }

  if (meta.description !== undefined) {
    metaJSONSchema.description = meta.description
  }

  if (meta.examples !== undefined) {
    metaJSONSchema.examples = meta.examples
  }

  return metaJSONSchema as JSONSchemaMeta<SCHEMA>
}
