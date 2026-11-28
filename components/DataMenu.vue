<script setup lang="ts">
import { BaseMenu, downloadJson, useToast } from 'rei-kit'
import { CloudDownload, CloudUpload, FileDown, FileUp, LogIn, LogOut, Save, Trash2 } from 'lucide-vue-next'

const { t } = useI18n()
const toast = useToast()
const { profile, replace, reset } = useProfile()
const drive = useDrive()
const file = ref<HTMLInputElement | null>(null)
const item =
  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-start text-sm text-ink outline-none hover:bg-muted focus-visible:bg-muted'

function exportJson() {
  downloadJson(profile.value, 'rirekisho-maker-data.json')
}

async function importJson(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  try {
    if (f.size > 1024 * 1024) throw new Error('size')
    if (!replace(JSON.parse(await f.text()))) throw new Error('shape')
    toast.success(t('data.loaded'))
  } catch {
    toast.danger(t('data.badFile'))
  }
}

async function run(fn: () => Promise<void>, ok: string) {
  try {
    await fn()
    toast.success(t(ok))
  } catch {
    toast.danger(t('data.driveError'))
  }
}
const driveSave = () => run(() => drive.save(profile.value), 'data.driveSaved')
const driveLoad = () =>
  run(async () => {
    const data = await drive.load()
    if (data == null) throw new Error('empty')
    if (!replace(data)) throw new Error('shape')
  }, 'data.loaded')
const driveIn = () => run(drive.signIn, 'data.signedIn')
const driveOut = () => run(drive.signOut, 'data.signedOut')

function clearAll() {
  if (window.confirm(t('data.clearConfirm'))) {
    reset()
    toast.success(t('data.cleared'))
  }
}
</script>

<template>
  <div class="flex items-center">
    <BaseMenu :label="t('data.menu')" align="end">
      <template #trigger>
        <span class="flex h-5 items-center gap-1.5 text-sm leading-none"><Save class="size-4" aria-hidden="true" /><span class="hidden sm:inline">{{ t('data.menu') }}</span></span>
      </template>
      <div class="w-64 p-1">
        <p class="px-3 pb-1 pt-2 text-xs text-ink-soft">{{ t('data.autosaved') }}</p>
        <button type="button" role="menuitem" :class="item" @click="exportJson"><FileDown class="size-4" aria-hidden="true" />{{ t('data.export') }}</button>
        <button type="button" role="menuitem" :class="item" @click="file?.click()"><FileUp class="size-4" aria-hidden="true" />{{ t('data.import') }}</button>
        <template v-if="drive.enabled">
          <hr class="my-1 border-hair" />
          <button v-if="!drive.signedIn.value" type="button" role="menuitem" :class="item" @click="driveIn"><LogIn class="size-4" aria-hidden="true" />{{ t('data.signIn') }}</button>
          <template v-else>
            <button type="button" role="menuitem" :class="item" @click="driveSave"><CloudUpload class="size-4" aria-hidden="true" />{{ t('data.driveSave') }}</button>
            <button type="button" role="menuitem" :class="item" @click="driveLoad"><CloudDownload class="size-4" aria-hidden="true" />{{ t('data.driveLoad') }}</button>
            <button type="button" role="menuitem" :class="item" @click="driveOut"><LogOut class="size-4" aria-hidden="true" />{{ t('data.signOut') }}</button>
          </template>
        </template>
        <hr class="my-1 border-hair" />
        <button type="button" role="menuitem" :class="[item, 'text-negative']" @click="clearAll"><Trash2 class="size-4" aria-hidden="true" />{{ t('data.clear') }}</button>
        <p class="px-3 pb-2 pt-1 text-xs text-ink-soft">{{ t('privacy.short') }}</p>
      </div>
    </BaseMenu>
    <input ref="file" type="file" accept="application/json,.json" class="sr-only" tabindex="-1" aria-hidden="true" @change="importJson" />
  </div>
</template>
