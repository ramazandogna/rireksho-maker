<script setup lang="ts">
import { BaseSwitch } from 'rei-kit'
import type { DocKind } from '~/lib/model'

const props = defineProps<{ kind: DocKind; fields: Set<string> }>()
const { t } = useI18n()
const { profile } = useProfile()
const isRirekisho = computed(() => props.kind === 'rirekisho')

const otherContact = ref(!!profile.value.person.contactAddress)
watch(otherContact, (on) => {
  if (on) return
  Object.assign(profile.value.person, { contactPostal: '', contactAddress: '', contactAddressKana: '', contactPhone: '' })
})
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <FieldText path="person.postal" :label="t('f.postal')" :hint="t('h.postal')" :maxlength="8" inputmode="numeric" autocomplete="postal-code" placeholder="160-0022" />
    <FieldText path="person.phone" type="tel" :label="t('f.phone')" :hint="t('h.phone')" :maxlength="16" inputmode="tel" autocomplete="tel" placeholder="090-1234-5678" />
    <div class="sm:col-span-2">
      <FieldText path="person.address" box="address" :label="t('f.address')" :hint="t('h.address')" :maxlength="80" autocomplete="street-address" />
    </div>
    <div v-if="isRirekisho" class="sm:col-span-2">
      <FieldText path="person.addressKana" box="addressKana" :label="t('f.addressKana')" :hint="t('h.addressKana')" :maxlength="120" />
    </div>
    <div class="sm:col-span-2">
      <FieldText path="person.email" type="email" box="email" :label="t('f.email')" :hint="t('h.email')" :maxlength="80" inputmode="email" autocomplete="email" />
    </div>
    <FieldText v-if="fields.has('station')" path="person.station" box="station" :label="t('f.station')" :hint="t('h.station')" :maxlength="40" />
    <FieldText v-if="fields.has('partTime.commute')" path="partTime.commute" :label="t('f.commute')" :hint="t('h.commute')" :maxlength="3" inputmode="numeric" />

    <template v-if="fields.has('contact')">
      <div class="sm:col-span-2">
        <BaseSwitch v-model="otherContact" :label="t('f.otherContact')" :hint="t('h.otherContact')" />
      </div>
      <template v-if="otherContact">
        <FieldText path="person.contactPostal" :label="t('f.postal')" :maxlength="8" inputmode="numeric" />
        <FieldText path="person.contactPhone" type="tel" :label="t('f.phone')" :maxlength="16" inputmode="tel" />
        <div class="sm:col-span-2">
          <FieldText path="person.contactAddress" box="contactAddress" :label="t('f.address')" :maxlength="80" />
        </div>
        <div class="sm:col-span-2">
          <FieldText path="person.contactAddressKana" box="contactAddressKana" :label="t('f.addressKana')" :maxlength="120" />
        </div>
      </template>
    </template>
  </div>
</template>
