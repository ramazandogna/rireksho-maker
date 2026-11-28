import type { InjectionKey } from 'vue'
import { getPath, setPath } from '~/lib/path'
import type { DocCheck } from './useDocCheck'

export interface FormContext {
  check: DocCheck
  /** After the user reached the preview, every error shows. */
  showAll: Ref<boolean>
}

export const FORM_CTX: InjectionKey<FormContext> = Symbol('form')

export function useFormContext(): FormContext {
  const ctx = inject(FORM_CTX)
  if (!ctx) throw new Error('useFormContext outside a document wizard')
  return ctx
}

/** Two-way binding to one profile path, plus its live issue. */
export function useFieldModel<T>(path: () => string) {
  const { profile } = useProfile()
  const ctx = useFormContext()
  const { t } = useI18n()
  const model = computed<T>({
    get: () => getPath(profile.value, path()) as T,
    set: (v) => setPath(profile.value, path(), v),
  })
  const touched = ref(false)
  const issue = computed(() => ctx.check.byField.value.get(path()))
  const error = computed(() => {
    const i = issue.value
    if (!i) return undefined
    if (i.code === 'required') {
      // Validation is debounced; never flash "required" on a field that has a value.
      const v = model.value as unknown
      if (typeof v === 'string' ? v.trim() : v && typeof v === 'object' && Object.values(v).every((x) => x != null)) return undefined
      if (!touched.value && !ctx.showAll.value) return undefined
    }
    return t(`issue.${i.code}`, { detail: i.detail ?? '' })
  })
  function blur() {
    touched.value = true
  }
  return { model, issue, error, blur, ctx }
}
