<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { RIREKISHO_STYLES, type RirekishoStyle } from '~/lib/model'

const model = defineModel<RirekishoStyle>({ required: true })
const { t } = useI18n()
const name = useId()

function onKey(e: KeyboardEvent, i: number) {
  const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
  if (!d) return
  e.preventDefault()
  const n = (i + d + RIREKISHO_STYLES.length) % RIREKISHO_STYLES.length
  model.value = RIREKISHO_STYLES[n]!
  ;(document.getElementById(`${name}-${n}`) as HTMLElement | null)?.focus()
}
</script>

<template>
  <div role="radiogroup" :aria-label="t('style.label')" class="grid gap-3 sm:grid-cols-3">
    <button
      v-for="(s, i) in RIREKISHO_STYLES"
      :id="`${name}-${i}`"
      :key="s"
      type="button"
      role="radio"
      :aria-checked="model === s"
      :tabindex="model === s ? 0 : -1"
      class="surface relative flex gap-3 rounded-card p-3 text-start transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      :class="model === s ? 'ring-2 ring-primary' : 'ring-1 ring-hair hover:ring-primary/50'"
      @click="model = s"
      @keydown="onKey($event, i)"
    >
      <span class="w-14 shrink-0"><DocThumb kind="rirekisho" :variant="s" /></span>
      <span class="min-w-0">
        <span class="block font-semibold text-ink">{{ t(`style.${s}.name`) }}</span>
        <span class="mt-0.5 block text-xs text-ink-soft">{{ t(`style.${s}.when`) }}</span>
      </span>
      <Check v-if="model === s" class="absolute end-2 top-2 size-4 text-primary" aria-hidden="true" />
    </button>
  </div>
</template>
