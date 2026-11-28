<script setup lang="ts">
import { BaseSelect } from 'rei-kit'
import type { YearMonth } from '~/lib/model'
import { warekiYear } from '~/lib/dates'

const props = defineProps<{ path: string; label: string; hint?: string; disabled?: boolean }>()
const { t } = useI18n()
const { profile } = useProfile()
const { model, error, blur } = useFieldModel<YearMonth>(() => props.path)

const thisYear = new Date().getFullYear()
const years = computed(() => {
  const japanese = profile.value.era === 'japanese'
  const out: { value: number; label: string }[] = []
  for (let y = thisYear + 6; y >= thisYear - 70; y--)
    out.push({ value: y, label: japanese ? `${y}（${warekiYear(y, 12)}）` : String(y) })
  return out
})
const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))

const y = computed({
  get: () => model.value?.y ?? undefined,
  set: (v) => {
    model.value = { y: v ?? null, m: model.value?.m ?? null }
    blur()
  },
})
const m = computed({
  get: () => model.value?.m ?? undefined,
  set: (v) => {
    model.value = { y: model.value?.y ?? null, m: v ?? null }
    blur()
  },
})
const id = useId()
</script>

<template>
  <fieldset :aria-describedby="error ? `${id}-err` : undefined" :disabled="disabled" class="min-w-0">
    <legend class="mb-1.5 text-sm font-medium text-ink">{{ label }}</legend>
    <div class="grid grid-cols-[1fr_6.5rem] gap-2">
      <BaseSelect v-model="y" :label="t('form.year')" label-hidden :options="years" :placeholder="t('form.year')" />
      <BaseSelect v-model="m" :label="t('form.month')" label-hidden :options="months" :placeholder="t('form.month')" />
    </div>
    <p v-if="error" :id="`${id}-err`" class="mt-1 text-sm text-negative" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="mt-1 text-xs text-ink-soft">{{ hint }}</p>
  </fieldset>
</template>
