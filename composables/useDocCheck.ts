import { loadMetrics, type Metrics } from '~/lib/text'
import { boxesFor, validate, type DocSpec, type Issue } from '~/lib/validate'

/**
 * Live validation for one document. Metrics (glyph list + widths, ~18 KB) load
 * on first use; until then nothing is reported and download stays disabled.
 */
export function useDocCheck(spec: () => DocSpec) {
  const { profile } = useProfile()
  const metrics = shallowRef<Metrics | null>(null)
  const issues = shallowRef<Issue[]>([])
  const failed = ref(false)

  onMounted(() => {
    loadMetrics()
      .then((m) => (metrics.value = m))
      .catch(() => (failed.value = true))
  })

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    [profile, metrics, spec],
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (metrics.value) issues.value = validate(profile.value, spec(), metrics.value)
      }, 120)
    },
    { deep: true, immediate: true },
  )

  const byField = computed(() => new Map(issues.value.map((i) => [i.field, i])))
  const boxes = computed(() => boxesFor(spec()))
  const ready = computed(() => metrics.value != null)
  const valid = computed(() => ready.value && issues.value.length === 0)

  return { metrics, issues, byField, boxes, ready, valid, failed }
}

export type DocCheck = ReturnType<typeof useDocCheck>
