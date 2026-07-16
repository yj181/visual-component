/**
 * 组件注册表 — 24 个组件
 */
import type { ComponentMeta } from '@vcl/renderer'
import { componentMetas } from './spec'
// 基础组件
import VButton from './basic/VButton.vue'
import VInput from './basic/VInput.vue'
import VSelect from './basic/VSelect.vue'
import VText from './basic/VText.vue'
import VImage from './basic/VImage.vue'
import VDivider from './basic/VDivider.vue'
import VCard from './basic/VCard.vue'
import VAlert from './basic/VAlert.vue'
import VAvatar from './basic/VAvatar.vue'
import VLink from './basic/VLink.vue'
import VTabs from './basic/VTabs.vue'
import VModal from './basic/VModal.vue'
import VTag from './basic/VTag.vue'
import VSteps from './basic/VSteps.vue'
import VProgress from './basic/VProgress.vue'
import VRating from './basic/VRating.vue'
import VBreadcrumb from './basic/VBreadcrumb.vue'
import VImageGallery from './basic/VImageGallery.vue'
import VTable from './basic/VTable.vue'
// 布局组件
import VContainer from './layout/VContainer.vue'
import VRow from './layout/VRow.vue'
import VCol from './layout/VCol.vue'
// 表单组件
import VForm from './form/VForm.vue'

export const componentRegistry = new Map<string, any>([
  ['VButton', VButton],
  ['VText', VText],
  ['VImage', VImage],
  ['VAvatar', VAvatar],
  ['VLink', VLink],
  ['VDivider', VDivider],
  ['VAlert', VAlert],
  ['VCard', VCard],
  ['VTabs', VTabs],
  ['VModal', VModal],
  ['VTag', VTag],
  ['VSteps', VSteps],
  ['VProgress', VProgress],
  ['VRating', VRating],
  ['VBreadcrumb', VBreadcrumb],
  ['VImageGallery', VImageGallery],
  ['VTable', VTable],
  ['VContainer', VContainer],
  ['VRow', VRow],
  ['VCol', VCol],
  ['VInput', VInput],
  ['VSelect', VSelect],
  ['VForm', VForm],
])

export function getComponent(type: string) {
  return componentRegistry.get(type)
}

export function getMetasByCategory() {
  const map: Record<string, ComponentMeta[]> = {}
  for (const meta of componentMetas) {
    if (!map[meta.category]) map[meta.category] = []
    map[meta.category].push(meta)
  }
  return map
}
