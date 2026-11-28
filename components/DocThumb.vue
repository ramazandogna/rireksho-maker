<script setup lang="ts">
import type { DocKind, RirekishoStyle } from '~/lib/model'

/** Tiny schematic of a document page, drawn with theme colours. */
defineProps<{ kind: DocKind; variant?: RirekishoStyle }>()
</script>

<template>
  <svg viewBox="0 0 84 112" class="h-auto w-full" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="82" height="110" rx="4" class="fill-surface stroke-hair" stroke-width="1.5" />
    <g class="fill-ink-soft/50">
      <template v-if="kind === 'rirekisho'">
        <rect x="8" y="8" width="22" height="4" rx="1" class="fill-ink/70" />
        <rect x="8" y="16" width="50" height="16" rx="1" fill="none" class="stroke-ink/60" stroke-width="1.2" />
        <rect x="63" y="8" width="13" height="17" rx="1" fill="none" class="stroke-primary" stroke-width="1.2" stroke-dasharray="2 1.5" />
        <rect x="8" y="35" width="68" height="14" rx="1" fill="none" class="stroke-ink/60" stroke-width="1.2" />
        <template v-if="variant === 'foreign'">
          <rect x="10" y="38" width="22" height="2.5" rx="1" class="fill-primary" />
          <rect x="36" y="38" width="22" height="2.5" rx="1" class="fill-primary" />
        </template>
        <rect x="8" y="52" width="68" :height="variant === 'parttime' ? 30 : 52" rx="1" fill="none" class="stroke-ink/60" stroke-width="1.2" />
        <path v-for="i in (variant === 'parttime' ? 4 : 8)" :key="i" :d="`M8 ${52 + i * 6}h68`" class="stroke-hair" stroke-width="1" />
        <path d="M18 52v52" class="stroke-hair" stroke-width="1" />
        <template v-if="variant === 'parttime'">
          <rect x="8" y="86" width="68" height="18" rx="1" fill="none" class="stroke-primary" stroke-width="1.2" />
          <rect x="11" y="90" width="30" height="2.5" rx="1" class="fill-primary" />
        </template>
      </template>
      <template v-else-if="kind === 'shokumu'">
        <rect x="27" y="9" width="30" height="4.5" rx="1" class="fill-ink/70" />
        <rect x="56" y="18" width="20" height="2.5" rx="1" />
        <rect x="8" y="26" width="18" height="3" rx="1" class="fill-primary" />
        <rect x="8" y="32" width="68" height="2.5" rx="1" />
        <rect x="8" y="37" width="52" height="2.5" rx="1" />
        <rect x="8" y="45" width="18" height="3" rx="1" class="fill-primary" />
        <rect x="8" y="51" width="68" height="6" rx="1" class="fill-muted" />
        <rect x="8" y="51" width="68" height="24" rx="1" fill="none" class="stroke-ink/40" stroke-width="1" />
        <rect x="11" y="61" width="50" height="2.5" rx="1" />
        <rect x="11" y="66" width="40" height="2.5" rx="1" />
        <rect x="8" y="82" width="18" height="3" rx="1" class="fill-primary" />
        <rect x="8" y="88" width="68" height="2.5" rx="1" />
        <rect x="8" y="93" width="44" height="2.5" rx="1" />
        <rect x="66" y="100" width="10" height="2.5" rx="1" class="fill-ink/70" />
      </template>
      <template v-else>
        <rect x="56" y="9" width="20" height="2.5" rx="1" />
        <rect x="8" y="17" width="30" height="3" rx="1" class="fill-ink/70" />
        <rect x="8" y="23" width="22" height="2.5" rx="1" />
        <rect x="50" y="32" width="26" height="2.5" rx="1" />
        <rect x="50" y="37" width="22" height="2.5" rx="1" />
        <rect x="50" y="42" width="18" height="2.5" rx="1" />
        <rect x="24" y="52" width="36" height="3.5" rx="1" class="fill-primary" />
        <rect x="8" y="62" width="68" height="2.5" rx="1" />
        <rect x="8" y="67" width="68" height="2.5" rx="1" />
        <rect x="8" y="72" width="54" height="2.5" rx="1" />
        <rect x="66" y="79" width="10" height="2.5" rx="1" class="fill-ink/70" />
        <rect x="38" y="88" width="8" height="2.5" rx="1" />
        <rect x="30" y="95" width="26" height="2.5" rx="1" />
      </template>
    </g>
  </svg>
</template>
