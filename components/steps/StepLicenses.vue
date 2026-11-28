<script setup lang="ts">
import { BaseButton, BaseCard } from 'rei-kit'
import { Plus, Trash2 } from 'lucide-vue-next'
import { newLicense } from '~/lib/model'

const props = defineProps<{ fields: Set<string> }>()
const { t } = useI18n()
const { profile } = useProfile()
const COMMON = ['日本語能力試験 N1 合格', '日本語能力試験 N2 合格', '日本語能力試験 N3 合格', 'TOEIC 公開テスト 800点 取得', '普通自動車第一種運転免許 取得']

function add(name = '') {
  profile.value.licenses.push({ ...newLicense(), name })
}
function remove(i: number) {
  profile.value.licenses.splice(i, 1)
}
</script>

<template>
  <div class="space-y-4">
    <p class="text-sm text-ink-soft">{{ t('h.licenses') }}</p>
    <TransitionGroup name="step" tag="div" class="space-y-4">
      <BaseCard v-for="(l, i) in profile.licenses" :key="l.id" padding="md">
        <div class="grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
          <FieldYm :path="`licenses.${i}.date`" :label="t('f.licenseDate')" />
          <FieldText :path="`licenses.${i}.name`" box="historyRow" :label="t('f.licenseName')" :maxlength="60" />
          <BaseButton variant="ghost" size="sm" @click="remove(i)">
            <Trash2 class="size-4" aria-hidden="true" /><span class="sr-only">{{ t('form.remove') }}</span>
          </BaseButton>
        </div>
      </BaseCard>
    </TransitionGroup>
    <div v-if="profile.licenses.length < 12" class="space-y-2">
      <BaseButton variant="secondary" block @click="add()">
        <Plus class="size-4" aria-hidden="true" /> {{ t('form.addLicense') }}
      </BaseButton>
      <div class="flex flex-wrap gap-1.5">
        <BaseButton v-for="c in COMMON" :key="c" size="xs" variant="quiet" pill lang="ja" @click="add(c)">+ {{ c }}</BaseButton>
      </div>
    </div>

    <div v-if="props.fields.has('skills.languages')" class="grid gap-5 pt-4">
      <FieldText path="skills.specialty" multiline :rows="2" :label="t('f.specialty')" :hint="t('h.specialty')" :maxlength="200" />
      <FieldText path="skills.languages" multiline :rows="2" :label="t('f.languages')" :hint="t('h.languages')" :maxlength="200" />
      <FieldText path="skills.pc" multiline :rows="2" :label="t('f.pc')" :hint="t('h.pc')" :maxlength="200" />
    </div>
  </div>
</template>
