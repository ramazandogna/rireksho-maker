<script setup lang="ts">
import { BaseInput } from 'rei-kit'

const props = defineProps<{ path: string; label: string; hint?: string; min?: string; max?: string }>()
const { model, error, blur } = useFieldModel<string>(() => props.path)
</script>

<template>
  <BaseInput v-model="model" type="date" :label="label" :hint="hint" :error="error" :min="min" :max="max" @blur="blur" />
</template>
