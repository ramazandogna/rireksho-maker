<script setup lang="ts">
import { BaseButton, BaseCard, BaseSelect, BaseSwitch } from 'rei-kit'
import { Plus, Trash2 } from 'lucide-vue-next'
import { EMPLOYMENT, LEAVE_REASON, newJob, newJobEvent, MAX_JOB_EVENTS } from '~/lib/model'

const props = defineProps<{ detailed?: boolean }>()
const { t } = useI18n()
const { profile } = useProfile()
const empOptions = EMPLOYMENT.map((s) => ({ value: s, label: s }))
const leaveOptions = LEAVE_REASON.map((s) => ({ value: s, label: s }))

function add() {
  profile.value.jobs.push(newJob())
}
function addEvent(i: number) {
  profile.value.jobs[i]!.events.push(newJobEvent())
}
function removeEvent(i: number, k: number) {
  profile.value.jobs[i]!.events.splice(k, 1)
}
function remove(i: number) {
  profile.value.jobs.splice(i, 1)
}
</script>

<template>
  <div class="space-y-4">
    <p class="text-sm text-ink-soft">{{ t(props.detailed ? 'h.jobsDetailed' : 'h.jobs') }}</p>
    <HistoryMeter v-if="!props.detailed" />
    <TransitionGroup name="step" tag="div" class="space-y-4">
      <BaseCard v-for="(j, i) in profile.jobs" :key="j.id" padding="md">
        <div class="grid gap-4 sm:grid-cols-2">
          <FieldText :path="`jobs.${i}.company`" box="historyRow" :label="t('f.company')" :hint="t('h.company')" :maxlength="60" />
          <BaseSelect v-model="j.employment" :label="t('f.employment')" :options="empOptions" />
          <div class="sm:col-span-2">
            <FieldText :path="`jobs.${i}.department`" box="historyRow" :label="t('f.department')" :hint="t('h.department')" :maxlength="60" />
          </div>
          <FieldYm :path="`jobs.${i}.start`" :label="t('f.jobStart')" />
          <FieldYm :path="`jobs.${i}.end`" :label="t('f.jobEnd')" :disabled="j.current" />
          <BaseSwitch v-model="j.current" :label="t('f.current')" />
          <BaseSelect v-if="!j.current" v-model="j.leaveReason" :label="t('f.leaveReason')" :options="leaveOptions" />
          <template v-if="props.detailed">
            <FieldText :path="`jobs.${i}.business`" box="business" :label="t('f.business')" :hint="t('h.business')" :maxlength="80" />
            <FieldText :path="`jobs.${i}.employees`" :label="t('f.employees')" :maxlength="10" inputmode="numeric" />
            <div class="sm:col-span-2">
              <FieldText :path="`jobs.${i}.duties`" box="duties" multiline :rows="6" :label="t('f.duties')" :hint="t('h.duties')" :maxlength="1200" examples="duties" lines />
            </div>
          </template>
          <div class="space-y-3 sm:col-span-2">
            <div v-for="(ev, k) in j.events" :key="ev.id" class="grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
              <FieldYm :path="`jobs.${i}.events.${k}.date`" :label="t('f.eventDate')" />
              <FieldText :path="`jobs.${i}.events.${k}.text`" box="historyRow" :label="t('f.eventText')" :maxlength="60" />
              <BaseButton variant="ghost" size="sm" @click="removeEvent(i, k)">
                <Trash2 class="size-4" aria-hidden="true" /><span class="sr-only">{{ t('form.remove') }}</span>
              </BaseButton>
            </div>
            <BaseButton v-if="j.events.length < MAX_JOB_EVENTS" variant="quiet" size="sm" @click="addEvent(i)">
              <Plus class="size-4" aria-hidden="true" /> {{ t('form.addJobEvent') }}
            </BaseButton>
          </div>
          <div class="flex justify-end sm:col-span-2">
            <BaseButton variant="ghost" size="sm" @click="remove(i)">
              <Trash2 class="size-4" aria-hidden="true" /> {{ t('form.remove') }}
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </TransitionGroup>
    <BaseButton v-if="profile.jobs.length < 15" variant="secondary" block @click="add">
      <Plus class="size-4" aria-hidden="true" /> {{ t('form.addJob') }}
    </BaseButton>
  </div>
</template>
