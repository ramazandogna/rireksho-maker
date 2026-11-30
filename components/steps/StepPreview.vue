<script setup lang="ts">
import { BaseAlert, BaseButton, BaseSpinner, SegmentedControl } from 'rei-kit'
import { Download, Wrench } from 'lucide-vue-next'
import type { DocKind, RirekishoStyle } from '~/lib/model'
import { fieldLabel } from '~/lib/labels'
import { stepOf, type StepKey } from '~/lib/steps'
import { layoutFor } from '~/lib/validate'
import { todayISO } from '~/lib/dates'

const props = defineProps<{ kind: DocKind; style: RirekishoStyle; steps: StepKey[] }>()
const emit = defineEmits<{ goto: [step: StepKey]; downloaded: [] }>()
const { t } = useI18n()
const { profile } = useProfile()
const { check } = useFormContext()

const host = ref<HTMLElement | null>(null)
const bytes = shallowRef<Uint8Array | null>(null)
const rendering = ref(false)
const failed = ref(false)

const TITLES: Record<DocKind, string> = { rirekisho: '履歴書', shokumu: '職務経歴書', soufujo: '送付状' }
const name = computed(() => [profile.value.person.familyName, profile.value.person.givenName].filter(Boolean).join(''))
const fileName = computed(() => `${TITLES[props.kind]}${name.value ? `_${name.value}` : ''}.pdf`)

const eraOptions = [
  { value: 'western' as const, label: '西暦' },
  { value: 'japanese' as const, label: '和暦' },
]

const issues = computed(() =>
  check.issues.value.map((i) => {
    const l = fieldLabel(i.field)
    return {
      ...i,
      label: l.n ? `${t(l.key)} #${l.n}` : t(l.key),
      message: t(`issue.${i.code}`, { detail: i.detail ?? '' }),
      step: stepOf(i.field, props.steps),
    }
  }),
)

let seq = 0
async function render() {
  const m = check.metrics.value
  if (!m || !host.value) return
  const id = ++seq
  rendering.value = true
  failed.value = false
  try {
    const [{ renderPdf }, { drawPdf }] = await Promise.all([import('~/lib/pdf/render'), import('~/lib/pdf/preview')])
    const layout = layoutFor({ kind: props.kind, style: props.style }, profile.value, m)
    const out = await renderPdf(layout, { title: TITLES[props.kind], author: name.value })
    if (id !== seq) return
    await drawPdf(out, host.value, (n) => t('preview.page', { n }))
    if (id === seq) bytes.value = out
  } catch (e) {
    console.error(e)
    if (id === seq) failed.value = true
  } finally {
    if (id === seq) rendering.value = false
  }
}

let timer: ReturnType<typeof setTimeout> | undefined
watch([profile, check.metrics], () => {
  clearTimeout(timer)
  bytes.value = null
  timer = setTimeout(render, 350)
}, { deep: true })
onMounted(render)
onBeforeUnmount(() => clearTimeout(timer))

const canDownload = computed(() => check.valid.value && bytes.value != null && !rendering.value)

function download() {
  if (!bytes.value || !canDownload.value) return
  const url = URL.createObjectURL(new Blob([bytes.value as BlobPart], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName.value
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  emit('downloaded')
}
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-4 sm:grid-cols-2 sm:items-start">
      <div>
        <FieldDate path="docDate" :label="t('f.docDate')" :hint="t('h.docDate')" />
        <p v-if="!profile.docDate" class="mt-1 text-xs text-ink-soft">{{ t('h.docDateDefault', { date: todayISO() }) }}</p>
      </div>
      <div>
        <p class="mb-1.5 text-sm font-medium text-ink">{{ t('f.era') }}</p>
        <SegmentedControl v-model="profile.era" :options="eraOptions" :aria-label="t('f.era')" />
      </div>
    </div>

    <BaseAlert v-if="issues.length" tone="warning">
      <template #title>{{ t('preview.fix', { n: issues.length }) }}</template>
      <ul class="mt-2 space-y-1.5">
        <li v-for="i in issues" :key="i.field" class="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span><strong class="font-medium">{{ i.label }}</strong> — {{ i.message }}</span>
          <BaseButton v-if="i.step && i.step !== 'preview'" size="xs" variant="secondary" @click="emit('goto', i.step)">
            <Wrench class="size-3.5" aria-hidden="true" /> {{ t('preview.goFix') }}
          </BaseButton>
        </li>
      </ul>
    </BaseAlert>
    <BaseAlert v-else-if="check.ready.value" tone="success">
      <template #title>{{ t('preview.ready') }}</template>
    </BaseAlert>

    <div class="sticky top-16 z-10 flex justify-center">
      <BaseButton size="lg" :disabled="!canDownload" :loading="rendering" class="shadow-(--shadow-raised)" @click="download">
        <Download class="size-5" aria-hidden="true" /> {{ t('preview.download') }}
      </BaseButton>
    </div>

    <div class="relative mx-auto max-w-[44rem]">
      <div v-if="rendering && !bytes" class="absolute inset-0 z-10 grid place-items-center">
        <BaseSpinner :label="t('preview.loading')" />
      </div>
      <BaseAlert v-if="failed" tone="danger">{{ t('preview.failed') }}</BaseAlert>
      <div ref="host" class="min-h-96 space-y-4 transition-opacity" :class="rendering ? 'opacity-60' : ''" :aria-busy="rendering" />
    </div>
  </div>
</template>
