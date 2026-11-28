<script setup lang="ts">
import { DEFAULT_COVER_BODY } from '~/lib/layout/soufujo'

const { t } = useI18n()
const { profile } = useProfile()
onMounted(() => {
  if (!profile.value.cover.body.trim()) profile.value.cover.body = DEFAULT_COVER_BODY
})
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <FieldText path="cover.company" :label="t('f.coverCompany')" :hint="t('h.coverCompany')" :maxlength="60" />
    <FieldText path="cover.department" :label="t('f.coverDepartment')" :maxlength="60" />
    <FieldText path="cover.recipient" :label="t('f.coverRecipient')" :hint="t('h.coverRecipient')" :maxlength="30" />
    <div class="sm:col-span-2">
      <FieldText path="cover.body" multiline :rows="8" :label="t('f.coverBody')" :hint="t('h.coverBody')" examples="cover.body" :maxlength="1000" />
    </div>
    <div class="sm:col-span-2">
      <FieldText path="cover.enclosures" multiline :rows="3" :label="t('f.enclosures')" :hint="t('h.enclosures')" :maxlength="200" />
    </div>
  </div>
</template>
