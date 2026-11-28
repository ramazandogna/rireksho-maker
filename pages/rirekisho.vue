<script setup lang="ts">
const { t } = useI18n()
const { style } = useProfile()
</script>

<template>
  <DocPage kind="rirekisho">
    <template #before>
      <h2 class="mb-3 text-lg font-semibold text-ink">{{ t('style.title') }}</h2>
      <ClientOnly>
        <StylePicker v-model="style" />
        <template #fallback><StylePicker :model-value="'jis'" /></template>
      </ClientOnly>
    </template>
  </DocPage>
</template>
