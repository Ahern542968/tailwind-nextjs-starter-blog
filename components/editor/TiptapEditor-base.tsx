'use client'

import { useEffect, useState, useRef } from 'react'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'

interface MenuBarProps {
  editor: Editor | null
}

const MenuBar = ({ editor }: MenuBarProps) => {
  if (!editor) return null

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-t-lg border bg-gray-50 p-2">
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
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={`rounded p-2 ${editor.isActive('heading', { level: 3 }) ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="三级标题"
      >
        H3
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
        className={`rounded p-2 ${editor.isActive('heading', { level: 4 }) ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="四级标题"
      >
        H4
      </button>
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
    </div>
  )
}

interface TiptapEditorProps {
  content?: string
  onMarkdownChange: (markdown: string) => void
}

const TiptapEditor = ({ content = '', onMarkdownChange }: TiptapEditorProps) => {
  const [isMounted, setIsMounted] = useState(false)
  const [editor, setEditor] = useState<Editor | null>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  // 将HTML转换为Markdown的简单转换函数
  const htmlToMarkdown = (html: string) => {
    return html
      .replace(/<h1>([\s\S]*?)<\/h1>/g, '# $1\n\n')
      .replace(/<h2>([\s\S]*?)<\/h2>/g, '## $1\n\n')
      .replace(/<h3>([\s\S]*?)<\/h3>/g, '### $1\n\n')
      .replace(/<h4>([\s\S]*?)<\/h4>/g, '#### $1\n\n')
      .replace(/<strong>([\s\S]*?)<\/strong>/g, '**$1**')
      .replace(/<em>([\s\S]*?)<\/em>/g, '*$1*')
      .replace(/<ul>([\s\S]*?)<\/ul>/g, (match, p1) =>
        p1.replace(/<li>([\s\S]*?)<\/li>/g, '- $1\n')
      )
      .replace(/<ol>([\s\S]*?)<\/ol>/g, (match, p1) => {
        let counter = 1
        return p1.replace(/<li>([\s\S]*?)<\/li>/g, (m, p) => `${counter++}. ${p}\n`)
      })
      .replace(/<p>([\s\S]*?)<\/p>/g, '$1\n\n')
      .replace(/<br\s*\/?>/g, '\n')
      .replace(/<\/?[^>]+(>|$)/g, '')
      .trim()
  }

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted || !editorRef.current) return

    const editorInstance = new Editor({
      element: editorRef.current,
      extensions: [StarterKit],
      content: content || '<p></p>',
      onUpdate: ({ editor }) => {
        const html = editor.getHTML()
        const markdown = htmlToMarkdown(html)
        onMarkdownChange(markdown)
      },
      editorProps: {
        attributes: {
          class: 'min-h-[300px] p-4 outline-none prose max-w-none',
        },
      },
    })

    setEditor(editorInstance)

    // 初始化内容
    const initialMarkdown = htmlToMarkdown(content || '<p></p>')
    onMarkdownChange(initialMarkdown)

    return () => {
      editorInstance.destroy()
    }
  }, [isMounted])

  if (!isMounted) {
    return (
      <div className="rounded-lg border">
        <div className="h-12 rounded-t-lg border bg-gray-50 p-2" />
        <div className="flex min-h-[300px] items-center justify-center border-t p-4">
          <div className="flex flex-col items-center">
            <div className="mb-3 h-12 w-12 animate-pulse rounded-full bg-gray-200" />
            <div className="mb-1 h-4 w-32 animate-pulse rounded bg-gray-200"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg border">
      <MenuBar editor={editor} />
      <div ref={editorRef} className="min-h-[300px] p-4" />
    </div>
  )
}

export default TiptapEditor
