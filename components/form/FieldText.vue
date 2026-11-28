<script setup lang="ts">
import { BaseBadge, BaseButton, BaseInput, BaseTextarea } from 'rei-kit'
import { EXAMPLES } from '~/lib/examples'
import { fitBox } from '~/lib/text'

const props = withDefaults(
  defineProps<{
    path: string
    label: string
    hint?: string
    /** Key into the document's box specs; defaults to the path. */
    box?: string
    multiline?: boolean
    rows?: number
    type?: 'text' | 'email' | 'tel'
    maxlength?: number
    autocomplete?: string
    inputmode?: 'text' | 'numeric' | 'tel' | 'email'
    examples?: string
    placeholder?: string
    /** Join inserted examples with a newline (lists) instead of directly (prose). */
    lines?: boolean
  }>(),
  { rows: 4, type: 'text', maxlength: 200 },
)

const { t } = useI18n()
const { model, error, blur, ctx } = useFieldModel<string>(() => props.path)

const spec = computed(() => ctx.check.boxes.value[props.box ?? props.path])
const fit = computed(() => {
  const m = ctx.check.metrics.value
  if (!m || !spec.value || !props.multiline) return null
  return fitBox(model.value ?? '', spec.value, m)
})
const examples = computed(() => (props.examples ? EXAMPLES[props.examples] ?? [] : []))

function insert(s: string) {
  const cur = (model.value ?? '').trimEnd()
  model.value = cur ? `${cur}${props.lines ? '\n' : ''}${s}` : s
}
</script>

<template>
  <div class="space-y-1.5">
    <BaseTextarea
      v-if="multiline"
      v-model="model"
      :label="label"
      :hint="hint"
      :error="error"
      :rows="rows"
      :maxlength="maxlength"
      :placeholder="placeholder"
      lang="ja"
      @blur="blur"
    />
    <BaseInput
      v-else
      v-model="model"
      :label="label"
      :hint="hint"
      :error="error"
      :type="type"
      :maxlength="maxlength"
      :autocomplete="autocomplete"
      :inputmode="inputmode"
      :placeholder="placeholder"
      @blur="blur"
    />
    <div v-if="fit" class="flex items-center justify-between gap-2 text-xs text-ink-soft" aria-live="polite">
      <span>{{ t('fit.lines', { used: fit.used, max: fit.max }) }}</span>
      <BaseBadge :tone="fit.fits ? 'success' : 'danger'">{{ fit.fits ? t('fit.ok') : t('fit.ng') }}</BaseBadge>
    </div>
    <div v-if="examples.length" class="flex flex-wrap gap-1.5 pt-1">
      <span class="w-full text-xs text-ink-soft">{{ t('form.examples') }}</span>
      <BaseButton
        v-for="ex in examples"
        :key="ex"
        size="xs"
        variant="secondary"
        pill
        lang="ja"
        class="text-start"
        @click="insert(ex)"
      >
        + {{ ex }}
      </BaseButton>
    </div>
  </div>
</template>
