// lib/tiptap/mathExtension.ts
import { Extension, Mark } from '@tiptap/core'
import katex, { KatexOptions } from 'katex'
import 'katex/dist/katex.min.css'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    math: {
      insertMath: (formula?: string) => ReturnType
    }
  }
}

export interface MathOptions {
  katexOptions?: Partial<KatexOptions>
}

export const MathExtension = Extension.create<MathOptions>({
  name: 'math',

  addOptions() {
    return {
      katexOptions: {
        output: 'html',
        throwOnError: false,
        displayMode: false,
      } as Partial<KatexOptions>,
    }
  },

  addCommands() {
    return {
      insertMath:
        (formula = 'e^{i\\pi} + 1 = 0') =>
        ({ commands }) => {
          return commands.insertContent({
            type: 'text',
            text: formula,
            marks: [{ type: 'math' }],
          })
        },
    }
  },

  addExtensions() {
    return [
      Mark.create({
        name: 'math',

        inclusive: false,

        parseHTML() {
          return [{ tag: 'span.math-inline' }]
        },

        renderHTML({ HTMLAttributes }) {
          try {
            const formula = HTMLAttributes?.formula || ''
            const html = katex.renderToString(formula, {
              throwOnError: false,
              displayMode: false,
            })
            return ['span', { class: 'math-inline', innerHTML: html }]
          } catch (error) {
            console.error('KaTeX 渲染错误:', error)
            return ['span', { class: 'math-inline text-red-500' }, '公式错误']
          }
        },

        addAttributes() {
          return {
            formula: {
              default: '',
              parseHTML: (element) => element.textContent || '',
            },
          }
        },
      }),
    ]
  },
})
