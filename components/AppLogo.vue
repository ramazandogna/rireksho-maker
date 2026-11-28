<script setup lang="ts">
defineProps<{ size?: number }>()
</script>

<template>
  <svg :width="size ?? 32" :height="size ?? 32" viewBox="0 0 64 64" role="img" aria-labelledby="rm-logo-t" xmlns="http://www.w3.org/2000/svg">
    <title id="rm-logo-t">Rirekisho Maker logo</title>
    <rect width="64" height="64" rx="14" fill="#286983" />
    <path d="M18 11h19l11 11v30a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3z" fill="#fffaf3" />
    <path d="M37 11v8a3 3 0 0 0 3 3h8z" fill="#f2e9e1" />
    <rect x="20" y="17" width="10" height="13" rx="1.6" fill="#286983" />
    <rect x="20" y="35" width="23" height="3" rx="1.5" fill="#a5c4cf" />
    <rect x="20" y="41" width="23" height="3" rx="1.5" fill="#a5c4cf" />
    <rect x="20" y="47" width="13" height="3" rx="1.5" fill="#a5c4cf" />
    <circle cx="42.5" cy="48.5" r="5.5" fill="#b4637a" />
    <path d="M40 48.5h5M42.5 46v5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" />
  </svg>
</template>
