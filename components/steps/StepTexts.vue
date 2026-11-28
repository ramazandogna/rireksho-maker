<script setup lang="ts">
const props = defineProps<{ items: { path: string; label: string; hint?: string; rows?: number }[] }>()
const { t } = useI18n()
</script>

<template>
  <div class="space-y-6">
    <FieldText
      v-for="it in props.items"
      :key="it.path"
      :path="it.path"
      multiline
      :rows="it.rows ?? 5"
      :label="t(it.label)"
      :hint="it.hint ? t(it.hint) : undefined"
      :examples="it.path"
      :maxlength="1200"
    />
  </div>
</template>
