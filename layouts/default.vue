<script setup lang="ts">
import { ToastHost } from 'rei-kit'
import { SkipLink } from 'rei-kit/web'

const { t } = useI18n()
const localePath = useLocalePath()
const head = useLocaleHead({ seo: true })

useHead(() => ({
  htmlAttrs: { lang: head.value.htmlAttrs?.lang },
  link: head.value.link,
  meta: head.value.meta,
}))
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-canvas text-ink">
    <SkipLink for="main" :label="t('nav.skip')" />
    <header class="sticky top-0 z-30 border-b border-hair bg-canvas/85 backdrop-blur supports-[backdrop-filter]:bg-canvas/70">
      <div class="shell flex h-14 items-center justify-between gap-3">
        <NuxtLink :to="localePath('/')" class="flex min-w-0 items-center gap-2 rounded-md font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary">
          <AppLogo :size="30" />
          <span class="truncate">Rirekisho Maker</span>
          <span class="hidden text-xs font-normal text-ink-soft md:inline" lang="ja">履歴書メーカー</span>
        </NuxtLink>
        <div class="flex items-center gap-4">
          <LazyDataMenu hydrate-on-interaction />
          <LocaleSwitcher />
        </div>
      </div>
    </header>

    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>

    <footer class="border-t border-hair py-6 text-sm text-ink-soft" lang="en">
      <div class="shell flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p>Made by <a href="https://github.com/ramazandogna" rel="noopener" target="_blank" class="font-medium text-primary underline-offset-2 hover:underline">Ramazan Dogan</a></p>
        <p class="flex gap-4"><NuxtLink :to="localePath('/privacy')" class="hover:text-primary">Privacy</NuxtLink><NuxtLink :to="localePath('/terms')" class="hover:text-primary">Terms</NuxtLink></p>
        <p>Issues &amp; suggestions: doganrmzn40[ @ ]gmail[ . ]com</p>
      </div>
    </footer>
    <ToastHost :close-label="t('common.close')" bottom />
  </div>
</template>
