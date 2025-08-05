import { useRef, useEffect, useState } from 'react'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { createLowlight } from 'lowlight'
import python from 'highlight.js/lib/languages/python'
import yaml from 'highlight.js/lib/languages/yaml'
import javascript from 'highlight.js/lib/languages/javascript'
import xml from 'highlight.js/lib/languages/xml'
import { MathExtension } from '@/lib/tiptap/mathExtension'
import 'katex/dist/katex.min.css'

// 初始化lowlight
const lowlight = createLowlight()

// 注册需要的语言高亮
lowlight.register('python', python)
lowlight.register('yaml', yaml)
lowlight.register('javascript', javascript) // 只保留一个 JavaScript 注册
lowlight.register('html', xml)

// 为纯文本添加空语言定义
lowlight.register('plaintext', () => ({
  contains: [], // 空数组表示不包含任何语法规则
}))

interface MenuBarProps {
  editor: Editor | null
}

const MenuBar = ({ editor }: MenuBarProps) => {
  const [codeLanguage, setCodeLanguage] = useState('python')

  if (!editor) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-t-lg border bg-gray-50 p-2">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`rounded p-2 ${editor.isActive('bold') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="加粗"
      >
        <strong>B</strong>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`rounded p-2 ${editor.isActive('italic') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="斜体"
      >
        <em>I</em>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`rounded p-2 ${editor.isActive('heading', { level: 1 }) ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="一级标题"
      >
        H1
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`rounded p-2 ${editor.isActive('heading', { level: 2 }) ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="二级标题"
      >
        H2
      </button>
      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`rounded p-2 ${editor.isActive('bulletList') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="无序列表"
      >
        • 列表
      </button>
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`rounded p-2 ${editor.isActive('orderedList') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="有序列表"
      >
        1. 列表
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={`rounded p-2 ${editor.isActive('code') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="内联代码"
      >
        &lt;&gt;
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={`rounded p-2 ${editor.isActive('codeBlock') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="代码块"
      >
        &lt;/&gt;
      </button>
      <select
        value={codeLanguage}
        onChange={(e) => {
          setCodeLanguage(e.target.value)
          editor.chain().focus().updateAttributes('codeBlock', { language: e.target.value }).run()
        }}
        className="rounded border p-2 text-sm"
      >
        <option value="python">Python</option>
        <option value="yaml">YAML</option>
        <option value="javascript">JavaScript</option>
        <option value="html">HTML</option>
        <option value="plaintext">纯文本</option>
      </select>
      <button
        onClick={() => {
          const formula = prompt('输入LaTeX公式', 'e^{i\\pi} + 1 = 0')
          if (formula && editor) {
            editor.commands.insertMath(formula)
          }
        }}
        className="rounded p-2 hover:bg-gray-100"
        title="数学公式"
      >
        Σ
      </button>
    </div>
  )
}

interface TiptapEditorProps {
  content?: string
  onHtmlChange: (html: string) => void
}

const TiptapEditorBackup = ({ content = '', onHtmlChange }: TiptapEditorProps) => {
  const [isMounted, setIsMounted] = useState(false)
  const [editor, setEditor] = useState<Editor | null>(null)
  const bubbleMenuRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  // 使用 useEffect 确保只在客户端初始化编辑器
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // 初始化编辑器
  useEffect(() => {
    if (!isMounted || !editorRef.current) return

    try {
      // 只有在客户端才初始化编辑器
      const editorInstance = new Editor({
        element: editorRef.current,
        extensions: [
          StarterKit.configure({
            codeBlock: false,
          }),
          CodeBlockLowlight.configure({
            lowlight,
            defaultLanguage: 'python',
          }),
          MathExtension,
        ],
        content: content || '<p></p>',
        onUpdate: ({ editor }) => {
          const html = editor.getHTML()
          onHtmlChange(html)
        },
        editorProps: {
          attributes: {
            class: 'min-h-[300px] p-4 outline-none prose max-w-none',
          },
        },
      })

      setEditor(editorInstance)

      return () => {
        editorInstance.destroy()
      }
    } catch (error) {
      console.error('编辑器初始化错误:', error)
    }
  }, [isMounted])

  // 处理气泡菜单
  useEffect(() => {
    if (!editor || !bubbleMenuRef.current || !isMounted) return

    const updateBubbleMenu = () => {
      if (!bubbleMenuRef.current) return

      const { from, to } = editor.state.selection
      const isTextSelection = editor.state.selection.$from.node()?.isTextblock

      if (!isTextSelection) {
        bubbleMenuRef.current.style.display = 'none'
        return
      }

      const start = editor.view.coordsAtPos(from)
      const end = editor.view.coordsAtPos(to)

      const left = (start.left + end.left) / 2
      const top = start.top - 40

      bubbleMenuRef.current.style.display = 'flex'
      bubbleMenuRef.current.style.position = 'absolute'
      bubbleMenuRef.current.style.left = `${left}px`
      bubbleMenuRef.current.style.top = `${top}px`
    }

    editor.on('selectionUpdate', updateBubbleMenu)
    editor.on('focus', updateBubbleMenu)
    editor.on('blur', () => {
      if (bubbleMenuRef.current) {
        bubbleMenuRef.current.style.display = 'none'
      }
    })

    return () => {
      editor.off('selectionUpdate', updateBubbleMenu)
      editor.off('focus', updateBubbleMenu)
      editor.off('blur', () => {})
    }
  }, [editor, isMounted])

  // 在服务器端渲染时显示加载状态
  if (!isMounted) {
    return (
      <div className="rounded-lg border">
        <div className="h-12 rounded-t-lg border bg-gray-50 p-2" />
        <div className="flex min-h-[300px] items-center justify-center border-t p-4">
          <div className="flex flex-col items-center">
            <div className="mb-3 h-12 w-12 animate-pulse rounded-full bg-gray-200" />
            <div className="mb-1 h-4 w-32 animate-pulse rounded bg-gray-200"></div>
            <div className="h-3 w-24 animate-pulse rounded bg-gray-200"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative rounded-lg border">
      <MenuBar editor={editor} />
      <div ref={editorRef} className="min-h-[300px] p-4" />

      {/* 气泡菜单 */}
      <div
        ref={bubbleMenuRef}
        className="z-10 hidden gap-1 rounded border bg-white p-1 shadow-lg"
        style={{ transform: 'translateX(-50%)' }}
      >
        {editor && (
          <>
            <button
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`rounded p-1 ${editor.isActive('bold') ? 'bg-gray-200' : ''}`}
            >
              加粗
            </button>
            <button
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`rounded p-1 ${editor.isActive('italic') ? 'bg-gray-200' : ''}`}
            >
              斜体
            </button>
            <button
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={`rounded p-1 ${editor.isActive('code') ? 'bg-gray-200' : ''}`}
            >
              代码
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default TiptapEditorBackup
