<script setup lang="ts">
/** Plain legal page shell. Legal text is English for every locale (one authoritative version). */
const props = defineProps<{ title: string; description: string }>()
useSeoMeta({ title: () => `${props.title} | Rirekisho Maker`, description: () => props.description })
</script>

<template>
  <article lang="en" class="shell max-w-3xl py-10 text-ink [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_p]:text-ink-soft [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ul]:text-ink-soft">
    <h1 class="text-3xl font-bold tracking-tight">{{ title }}</h1>
    <p class="text-sm">Last updated: 2026-11-29</p>
    <slot />
  </article>
</template>
