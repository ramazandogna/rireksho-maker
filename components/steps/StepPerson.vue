<script setup lang="ts">
import { BaseSelect } from 'rei-kit'
import type { DocKind } from '~/lib/model'
import { todayISO } from '~/lib/dates'

const props = defineProps<{ kind: DocKind; fields: Set<string> }>()
const { t } = useI18n()
const { profile } = useProfile()

const VISA = [
  '永住者', '日本人の配偶者等', '永住者の配偶者等', '定住者', '技術・人文知識・国際業務', '特定技能1号', '特定技能2号',
  '高度専門職', '技能', '経営・管理', '介護', '留学', '家族滞在', '特定活動', '技能実習', '育成就労',
] as const
const visaOptions = VISA.map((v) => ({ value: v, label: v }))
const genderOptions = computed(() => [
  { value: '', label: t('form.genderBlank') },
  { value: '男', label: '男' },
  { value: '女', label: '女' },
])
const isRirekisho = computed(() => props.kind === 'rirekisho')
const max = todayISO()
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <FieldText path="person.familyName" box="name" :label="t('f.familyName')" :hint="t('h.familyName')" :maxlength="20" autocomplete="family-name" />
    <FieldText path="person.givenName" box="name" :label="t('f.givenName')" :hint="t('h.givenName')" :maxlength="20" autocomplete="given-name" />
    <template v-if="isRirekisho">
      <FieldText path="person.familyKana" box="nameKana" :label="t('f.familyKana')" :hint="t('h.kana')" :maxlength="30" />
      <FieldText path="person.givenKana" box="nameKana" :label="t('f.givenKana')" :hint="t('h.kana')" :maxlength="30" />
      <FieldDate path="person.birth" :label="t('f.birth')" :hint="t('h.birth')" min="1930-01-01" :max="max" />
      <BaseSelect v-model="profile.person.gender" :label="t('f.gender')" :hint="t('h.gender')" :options="genderOptions" />
      <template v-if="fields.has('nationality')">
        <FieldText path="person.nationality" :label="t('f.nationality')" :hint="t('h.nationality')" :maxlength="30" />
        <BaseSelect v-model="profile.person.visaStatus" :label="t('f.visaStatus')" :hint="t('h.visaStatus')" :options="visaOptions" :placeholder="t('form.choose')" />
        <FieldDate path="person.visaExpiry" :label="t('f.visaExpiry')" :hint="t('h.visaExpiry')" />
      </template>
    </template>
  </div>
</template>
