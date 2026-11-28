<script setup lang="ts">
import { BaseMenu } from 'rei-kit'
import { Languages } from 'lucide-vue-next'
import { LOCALES } from '~/i18n/locales.config'

const { t, locale } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const current = computed(() => LOCALES.find((l) => l.code === locale.value)?.name ?? '')
</script>

<template>
  <BaseMenu :label="t('nav.language')" align="end">
    <template #trigger>
      <span class="flex h-5 items-center gap-1.5 text-sm leading-none"><Languages class="size-4" aria-hidden="true" />{{ current }}</span>
    </template>
    <div class="grid w-48 gap-0.5 p-1">
      <NuxtLink
        v-for="l in LOCALES"
        :key="l.code"
        :to="switchLocalePath(l.code)"
        role="menuitem"
        :lang="l.code"
        :hreflang="l.language"
        :aria-current="l.code === locale ? 'true' : undefined"
        class="rounded-md px-3 py-2 text-sm text-ink outline-none hover:bg-muted focus-visible:bg-muted aria-[current]:font-semibold aria-[current]:text-primary"
      >
        {{ l.name }}
      </NuxtLink>
    </div>
  </BaseMenu>
</template>
