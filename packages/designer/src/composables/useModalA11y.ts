/**
 * 弹窗无障碍：focus trap + Esc 关闭 + 焦点还原
 *
 * 用法：
 *   // 内联弹窗（open 是 ref）
 *   useModalA11y(showCode, () => (showCode.value = false))
 *   // 子组件弹窗（组件存在即打开）
 *   const open = ref(true)
 *   useModalA11y(open, () => emit('close'))
 *
 * 配合模板：overlay 加 role="dialog" aria-modal="true" :aria-labelledby="titleId"
 * 与 data-vcl-modal（focus trap 用它定位当前可见弹窗）。
 *
 * 设计器内弹窗互斥（同时只开一个），故用 document.querySelector 定位足够。
 */
import { watch, onUnmounted, nextTick, type Ref } from 'vue'

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  )
}

function findOpenModal(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-vcl-modal]')
}

export function useModalA11y(open: Ref<boolean>, close: () => void) {
  let lastFocused: HTMLElement | null = null

  function restoreFocus() {
    lastFocused?.focus?.()
    lastFocused = null
  }

  function onKeydown(e: KeyboardEvent) {
    if (!open.value) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.key === 'Tab') {
      const modal = findOpenModal()
      if (!modal) return
      const focusable = getFocusable(modal)
      if (!focusable.length) {
        e.preventDefault()
        modal.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement as HTMLElement
      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  function activate() {
    lastFocused = document.activeElement as HTMLElement
    document.addEventListener('keydown', onKeydown)
    nextTick(() => {
      const modal = findOpenModal()
      if (!modal) return
      modal.setAttribute('tabindex', '-1')
      const focusable = getFocusable(modal)
      ;(focusable[0] || modal).focus()
    })
  }

  function deactivate() {
    document.removeEventListener('keydown', onKeydown)
    restoreFocus()
  }

  watch(open, (isOpen) => {
    if (isOpen) activate()
    else deactivate()
  }, { immediate: true })

  onUnmounted(deactivate)
}
