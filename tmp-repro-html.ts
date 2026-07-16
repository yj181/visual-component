import { generateHtml } from './packages/designer/src/htmlGenerator.ts'

// 最简单能复现的场景：多个子节点 —— buildProps 顶层逗号拼接的 JS 对象语法
const schema = {
  id: 'root',
  type: 'VContainer',
  props: { direction: 'column', gap: '12px' },
  children: [
    { id: '1', type: 'VButton', props: { text: '提交', type: 'primary' } },
    { id: '2', type: 'VText', props: { text: 'hello', tag: 'p' } },
  ],
}
const html = generateHtml(schema, 'Demo')
console.log(html)
