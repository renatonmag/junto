import type { z } from 'zod'

/** Form state for a flat object of text fields, validated with a Zod schema. */
export function useZodForm<T extends Record<string, string>>(schema: z.ZodType<T>, initial: T) {
  const form = ref({ ...initial }) as Ref<T>
  const errors = ref<Partial<Record<string, string>>>({})

  /** Returns the parsed values, or null after filling in `errors`. */
  function validate(): T | null {
    errors.value = {}
    const result = schema.safeParse(form.value)
    if (result.success) return result.data

    for (const issue of result.error.issues) {
      errors.value[String(issue.path[0])] ??= issue.message
    }
    return null
  }

  function reset() {
    form.value = { ...initial }
    errors.value = {}
  }

  return { form, errors, validate, reset }
}
