<script setup lang="ts">
import { BaseButton, BaseCard, BaseSelect } from 'rei-kit'
import { Plus, Trash2 } from 'lucide-vue-next'
import { SCHOOL_STATUS, newSchool } from '~/lib/model'

const { t } = useI18n()
const { profile } = useProfile()
const statusOptions = SCHOOL_STATUS.map((s) => ({ value: s, label: s }))

function add() {
  profile.value.schools.push(newSchool())
}
function remove(i: number) {
  profile.value.schools.splice(i, 1)
}
</script>

<template>
  <div class="space-y-4">
    <p class="text-sm text-ink-soft">{{ t('h.schools') }}</p>
    <HistoryMeter />
    <TransitionGroup name="step" tag="div" class="space-y-4">
      <BaseCard v-for="(s, i) in profile.schools" :key="s.id" padding="md">
        <div class="grid gap-4 sm:grid-cols-2">
          <FieldText :path="`schools.${i}.name`" box="historyRow" :label="t('f.schoolName')" :hint="t('h.schoolName')" :maxlength="60" />
          <FieldText :path="`schools.${i}.faculty`" box="historyRow" :label="t('f.faculty')" :hint="t('h.faculty')" :maxlength="60" />
          <FieldYm :path="`schools.${i}.start`" :label="t('f.enrolled')" />
          <FieldYm :path="`schools.${i}.end`" :label="t('f.graduated')" :hint="t('h.graduated')" />
          <BaseSelect v-model="s.status" :label="t('f.schoolStatus')" :options="statusOptions" />
          <div class="flex items-end justify-end">
            <BaseButton variant="ghost" size="sm" :aria-label="t('form.remove')" @click="remove(i)">
              <Trash2 class="size-4" aria-hidden="true" /> {{ t('form.remove') }}
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </TransitionGroup>
    <BaseButton v-if="profile.schools.length < 12" variant="secondary" block @click="add">
      <Plus class="size-4" aria-hidden="true" /> {{ t('form.addSchool') }}
    </BaseButton>
  </div>
</template>
