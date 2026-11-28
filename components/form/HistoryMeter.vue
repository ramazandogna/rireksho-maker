<script setup lang="ts">
import { ProgressBar } from 'rei-kit'
import { historyRows } from '~/lib/layout/history'
import { historyCapacity } from '~/lib/layout/rirekisho'
import { fitBox } from '~/lib/text'

/** Rows the 学歴・職歴 table needs versus what the chosen style has. */
const { t } = useI18n()
const { profile, style } = useProfile()
const { check } = useFormContext()

const max = computed(() => historyCapacity(style.value).history)
const used = computed(() => {
  const m = check.metrics.value
  const box = check.boxes.value.historyRow
  const rows = historyRows(profile.value)
  if (!m || !box) return rows.length
  return rows.reduce((n, r) => n + Math.max(1, fitBox(r.text, { ...box, maxLines: 99 }, m).used), 0)
})
</script>

<template>
  <div class="space-y-1" aria-live="polite">
    <div class="flex justify-between text-xs" :class="used > max ? 'text-negative' : 'text-ink-soft'">
      <span>{{ t('fit.rows') }}</span>
      <span>{{ used }} / {{ max }}</span>
    </div>
    <ProgressBar :value="Math.min(used, max)" :max="max" size="sm" :label="t('fit.rows')" />
    <p v-if="used > max" class="text-xs text-negative">{{ t('fit.rowsOver') }}</p>
  </div>
</template>
