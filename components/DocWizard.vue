<script setup lang="ts">
import { BaseButton, BaseStepper } from 'rei-kit'
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-vue-next'
import type { DocKind } from '~/lib/model'
import { styleFields } from '~/lib/layout/rirekisho'
import { stepOf, stepsFor, type StepKey } from '~/lib/steps'

const props = defineProps<{ kind: DocKind }>()
const { t } = useI18n()
const { style } = useProfile()

const check = useDocCheck(() => ({ kind: props.kind, style: style.value }))
const showAll = ref(false)
provide(FORM_CTX, { check, showAll })

const steps = computed(() => stepsFor(props.kind))
const current = ref<StepKey>(steps.value[0]!)
const index = computed(() => steps.value.indexOf(current.value))
const fields = computed(() => (props.kind === 'rirekisho' ? styleFields(style.value) : new Set<string>()))
const downloaded = ref(false)

const flagged = computed(() => {
  const s = new Set<StepKey>()
  if (!showAll.value) return s
  for (const i of check.issues.value) {
    const k = stepOf(i.field, steps.value)
    if (k) s.add(k)
  }
  return s
})

const stepperSteps = computed(() =>
  steps.value.map((key) => ({ key, label: t(`step.${key}`), error: flagged.value.has(key) })),
)

const textItems = computed(() => {
  if (props.kind === 'shokumu')
    return [
      { path: 'career.summary', label: 'f.summary', hint: 'h.summary', rows: 4 },
      { path: 'career.skills', label: 'f.careerSkills', hint: 'h.careerSkills', rows: 5 },
      { path: 'career.projects', label: 'f.careerProjects', hint: 'h.careerProjects', rows: 5 },
      { path: 'career.selfPR', label: 'f.selfPR', hint: 'h.selfPR', rows: 6 },
    ]
  const f = fields.value
  const items: { path: string; label: string; hint?: string; rows?: number }[] = []
  if (f.has('selfPR')) items.push({ path: 'selfPR', label: 'f.selfPR', hint: 'h.selfPR' })
  if (f.has('motivation'))
    items.push({ path: 'motivation', label: style.value === 'jis' ? 'f.motivationJis' : 'f.motivation', hint: 'h.motivation' })
  if (f.has('partTime.days')) items.push({ path: 'partTime.days', label: 'f.days', hint: 'h.days', rows: 2 })
  if (f.has('wishes')) items.push({ path: 'wishes', label: 'f.wishes', hint: 'h.wishes', rows: 3 })
  return items
})

const top = ref<HTMLElement | null>(null)
function go(k: StepKey) {
  current.value = k
  if (k === 'preview') showAll.value = true
  nextTick(() => {
    const el = top.value
    if (!el) return
    // Bring the new step into view unless it is already right under the header.
    const y = el.getBoundingClientRect().top
    if (y < 64 || y > 96) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  })
}
function next() {
  const k = steps.value[index.value + 1]
  if (k) go(k)
}
function back() {
  const k = steps.value[index.value - 1]
  if (k) go(k)
}
</script>

<template>
  <section ref="top" class="scroll-mt-20 space-y-6" :aria-label="t(`doc.${kind}.name`)">
    <!-- Mobile: compact progress + jump menu (the full stepper cannot fit 8 labels on a phone). -->
    <div class="space-y-2 md:hidden">
      <div class="flex gap-1" aria-hidden="true">
        <span
          v-for="(s, i) in steps"
          :key="s"
          class="h-1.5 flex-1 rounded-full transition-colors"
          :class="flagged.has(s) ? 'bg-negative' : i <= index ? 'bg-primary' : 'bg-hair'"
        />
      </div>
      <label class="relative block">
        <span class="sr-only">{{ t('step.label') }}</span>
        <select
          :value="current"
          class="w-full appearance-none rounded-lg border border-hair bg-surface py-2.5 ps-3 pe-9 text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-primary"
          @change="go(($event.target as HTMLSelectElement).value as StepKey)"
        >
          <option v-for="(s, i) in steps" :key="s" :value="s">
            {{ i + 1 }} / {{ steps.length }} · {{ t(`step.${s}`) }}{{ flagged.has(s) ? ` (${t('step.error')})` : '' }}
          </option>
        </select>
        <ChevronDown class="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
      </label>
    </div>

    <div class="hidden overflow-x-auto pb-1 md:block">
      <BaseStepper
        :model-value="current"
        :steps="stepperSteps"
        :label="t('step.label')"
        interactive
        :state-labels="{ complete: t('step.complete'), error: t('step.error') }"
        @update:model-value="go"
      />
    </div>

    <h2 tabindex="-1" class="text-xl font-semibold text-ink outline-none">{{ t(`step.${current}`) }}</h2>

    <Transition name="step" mode="out-in">
      <div :key="current">
        <StepPerson v-if="current === 'person'" :kind="kind" :fields="fields" />
        <StepContact v-else-if="current === 'contact'" :kind="kind" :fields="fields" />
        <StepPhoto v-else-if="current === 'photo'" />
        <StepSchools v-else-if="current === 'schools'" />
        <StepJobs v-else-if="current === 'jobs'" :detailed="kind === 'shokumu'" />
        <StepLicenses v-else-if="current === 'licenses'" :fields="fields" />
        <StepTexts v-else-if="current === 'texts' || current === 'career'" :items="textItems" />
        <StepCover v-else-if="current === 'cover'" />
        <template v-else-if="current === 'preview'">
          <StepPreview :kind="kind" :style="style" :steps="steps" @goto="go" @downloaded="downloaded = true" />
          <NextDocs v-if="downloaded" :current="kind" class="mt-8" />
        </template>
      </div>
    </Transition>

    <nav
      class="sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t border-hair bg-canvas/95 px-4 py-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-4 sm:pb-0 sm:backdrop-blur-none" :aria-label="t('step.nav')">
      <BaseButton variant="ghost" :disabled="index === 0" @click="back">
        <ArrowLeft class="size-4" aria-hidden="true" /> {{ t('step.back') }}
      </BaseButton>
      <span class="text-sm text-ink-soft">{{ index + 1 }} / {{ steps.length }}</span>
      <BaseButton v-if="index < steps.length - 1" @click="next">
        {{ index === steps.length - 2 ? t('step.toPreview') : t('step.next') }} <ArrowRight class="size-4" aria-hidden="true" />
      </BaseButton>
      <span v-else />
    </nav>
  </section>
</template>
