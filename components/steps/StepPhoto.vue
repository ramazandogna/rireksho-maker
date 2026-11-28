<script setup lang="ts">
import { BaseButton, BaseSlider, FileDrop, useToast } from 'rei-kit'
import { Check, Trash2 } from 'lucide-vue-next'

/**
 * Photo crop locked to 3:4 (30×40 mm on the page). Output is a JPEG of at
 * most 100 KB so it fits in localStorage and a Drive save.
 */
const { t } = useI18n()
const toast = useToast()
const { profile } = useProfile()

const MAX_BYTES = 100 * 1024
const OUT_W = 450
const OUT_H = 600

const files = ref<File[]>([])
const img = shallowRef<HTMLImageElement | null>(null)
const frame = ref<HTMLElement | null>(null)
const zoom = ref(1)
const pos = reactive({ x: 0, y: 0 })
const busy = ref(false)

watch(files, (list) => {
  const f = list[0]
  if (!f) return
  const url = URL.createObjectURL(f)
  const el = new Image()
  el.onload = () => {
    img.value = el
    zoom.value = 1
    pos.x = 0
    pos.y = 0
  }
  el.onerror = () => toast.danger(t('photo.bad'))
  el.src = url
})

/** Scale at which the image just covers the frame. */
function coverScale(fw: number, fh: number): number {
  const i = img.value!
  return Math.max(fw / i.naturalWidth, fh / i.naturalHeight)
}

function clamp(fw: number, fh: number) {
  const i = img.value
  if (!i) return
  const s = coverScale(fw, fh) * zoom.value
  const maxX = Math.max(0, (i.naturalWidth * s - fw) / 2)
  const maxY = Math.max(0, (i.naturalHeight * s - fh) / 2)
  pos.x = Math.min(maxX, Math.max(-maxX, pos.x))
  pos.y = Math.min(maxY, Math.max(-maxY, pos.y))
}

const style = computed(() => {
  const i = img.value
  const f = frame.value
  if (!i || !f) return {}
  const s = coverScale(f.clientWidth, f.clientHeight) * zoom.value
  return {
    width: `${i.naturalWidth * s}px`,
    height: `${i.naturalHeight * s}px`,
    transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
  }
})

watch(zoom, () => frame.value && clamp(frame.value.clientWidth, frame.value.clientHeight))

let drag: { id: number; x: number; y: number } | null = null
function down(e: PointerEvent) {
  drag = { id: e.pointerId, x: e.clientX - pos.x, y: e.clientY - pos.y }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId || !frame.value) return
  pos.x = e.clientX - drag.x
  pos.y = e.clientY - drag.y
  clamp(frame.value.clientWidth, frame.value.clientHeight)
}
function up() {
  drag = null
}
function key(e: KeyboardEvent) {
  const d = e.shiftKey ? 20 : 5
  const map: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
  const v = map[e.key]
  if (!v || !frame.value) return
  e.preventDefault()
  pos.x += v[0]
  pos.y += v[1]
  clamp(frame.value.clientWidth, frame.value.clientHeight)
}

function blobOf(c: HTMLCanvasElement, q: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', q))
}

async function apply() {
  const i = img.value, f = frame.value
  if (!i || !f) return
  busy.value = true
  try {
    const fw = f.clientWidth, fh = f.clientHeight
    const s = coverScale(fw, fh) * zoom.value
    // Frame rectangle in source-image pixels.
    const sw = fw / s, sh = fh / s
    const sx = (i.naturalWidth - sw) / 2 - pos.x / s
    const sy = (i.naturalHeight - sh) / 2 - pos.y / s
    const c = document.createElement('canvas')
    c.width = OUT_W
    c.height = OUT_H
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, OUT_W, OUT_H)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(i, sx, sy, sw, sh, 0, 0, OUT_W, OUT_H)
    let blob = await blobOf(c, 0.88)
    for (let q = 0.8; blob.size > MAX_BYTES && q > 0.3; q -= 0.1) blob = await blobOf(c, q)
    if (blob.size > MAX_BYTES) throw new Error('size')
    profile.value.person.photo = await new Promise<string>((res) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.readAsDataURL(blob)
    })
    img.value = null
    files.value = []
    toast.success(t('photo.saved'))
  } catch {
    toast.danger(t('photo.bad'))
  } finally {
    busy.value = false
  }
}

function removePhoto() {
  profile.value.person.photo = ''
}
</script>

<template>
  <div class="space-y-5">
    <p class="text-sm text-ink-soft">{{ t('h.photo') }}</p>

    <div v-if="img" class="flex flex-col items-center gap-4">
      <div
        ref="frame"
        class="relative aspect-[3/4] w-56 cursor-grab touch-none overflow-hidden rounded-card bg-muted ring-2 ring-primary active:cursor-grabbing"
        tabindex="0"
        role="img"
        :aria-label="t('photo.frame')"
        @pointerdown="down"
        @pointermove="move"
        @pointerup="up"
        @pointercancel="up"
        @keydown="key"
      >
        <img :src="img.src" alt="" draggable="false" class="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none" :style="style" />
        <div class="pointer-events-none absolute inset-x-[18%] top-[12%] bottom-[30%] rounded-[50%] border border-dashed border-white/70" aria-hidden="true" />
      </div>
      <div class="w-full max-w-xs">
        <BaseSlider v-model="zoom" :label="t('photo.zoom')" :min="1" :max="3" :step="0.01" />
      </div>
      <p class="text-xs text-ink-soft">{{ t('photo.dragHint') }}</p>
      <BaseButton :loading="busy" @click="apply"><Check class="size-4" aria-hidden="true" /> {{ t('photo.use') }}</BaseButton>
    </div>

    <template v-else>
      <div v-if="profile.person.photo" class="flex items-center gap-4">
        <img :src="profile.person.photo" :alt="t('photo.current')" width="96" height="128" class="h-32 w-24 rounded-md object-cover ring-1 ring-hair" />
        <BaseButton variant="ghost" size="sm" @click="removePhoto"><Trash2 class="size-4" aria-hidden="true" /> {{ t('form.remove') }}</BaseButton>
      </div>
      <FileDrop
        v-model="files"
        :label="t('photo.drop')"
        :hint="t('photo.dropHint')"
        :browse-label="t('photo.browse')"
        :remove-label="t('form.remove')"
        accept="image/jpeg,image/png,image/webp"
        :max-size="20 * 1024 * 1024"
        :too-large-label="t('photo.tooLarge')"
      />
    </template>
  </div>
</template>
