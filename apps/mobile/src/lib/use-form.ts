import { useState } from 'react'
import type { z } from 'zod'

/** The state of a form, checked against a schema when it's submitted. */
export function useForm<Values extends Record<string, string>>(schema: z.ZodType<Values>, initial: Values) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})

  function field(name: keyof Values) {
    return {
      value: values[name],
      error: errors[name],
      onChangeText: (text: string) => {
        setValues(current => ({ ...current, [name]: text }))
        setErrors(current => ({ ...current, [name]: undefined }))
      },
    }
  }

  /** The valid values, or undefined after showing the errors. */
  function validate() {
    const result = schema.safeParse(values)
    if (result.success) {
      setErrors({})
      return result.data
    }
    const found: Partial<Record<keyof Values, string>> = {}
    for (const issue of result.error.issues) found[issue.path[0] as keyof Values] ??= issue.message
    setErrors(found)
  }

  return { field, validate }
}
