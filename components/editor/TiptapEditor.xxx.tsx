'use client'

import { useEffect, useState, useRef } from 'react'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { Dropcursor } from '@tiptap/extension-dropcursor'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import { uploadImage } from 'app/lib/image-upload'

// 自定义图片节点
const CustomImage = Image.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ImageComponent)
  },
})

import type { NodeViewProps } from '@tiptap/react'

// 图片组件
const ImageComponent = ({ node, updateAttributes }: NodeViewProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [src, setSrc] = useState(node.attrs.src)
  const [alt, setAlt] = useState(node.attrs.alt || '')

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    setIsLoading(true)
    const file = e.target.files[0]

    try {
      const url = await uploadImage(file)
      setSrc(url)
      updateAttributes({ src: url })
    } catch (error) {
      console.error('上传图片失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative my-4">
      {src ? (
        <img
          src={src}
          alt={alt}
          className="h-auto max-w-full rounded-lg border border-gray-200 dark:border-gray-700"
        />
      ) : (
        <div className="flex h-48 w-full items-center justify-center rounded-lg border-2 border-dashed bg-gray-100 dark:border-gray-700 dark:bg-gray-800">
          {isLoading ? (
            <div className="text-gray-500 dark:text-gray-400">上传中...</div>
          ) : (
            <label className="cursor-pointer text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
              点击上传图片
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          )}
        </div>
      )}
      <input
        type="text"
        value={alt}
        onChange={(e) => {
          setAlt(e.target.value)
          updateAttributes({ alt: e.target.value })
        }}
        placeholder="图片描述..."
        className="mt-2 w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
      />
    </div>
  )
}

interface MenuBarProps {
  editor: Editor | null
  onImageUpload: () => void
}

const MenuBar = ({ editor, onImageUpload }: MenuBarProps) => {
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
      <button
        onClick={() => {
          const previousUrl = editor.getAttributes('link').href
          const url = window.prompt('URL', previousUrl || 'https://')

          // 取消
          if (url === null) return

          // 清空链接
          if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run()
            return
          }

          // 更新链接
          editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
        }}
        className={`rounded p-2 ${editor.isActive('link') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
        title="添加链接"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <button onClick={onImageUpload} className="rounded p-2 hover:bg-gray-100" title="插入图片">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  )
}

interface TiptapEditorProps {
  content?: string
  onMarkdownChange: (markdown: string) => void
}

const TiptapEditorXxx = ({ content = '', onMarkdownChange }: TiptapEditorProps) => {
  const [isMounted, setIsMounted] = useState(false)
  const [editor, setEditor] = useState<Editor | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  // 将HTML转换为Markdown的函数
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
      .replace(/<a\s+href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
      .replace(
        /<img\s+src="([^"]*)"(?:\s+alt="([^"]*)")?[^>]*>/g,
        (_, src, alt) => `![${alt || ''}](${src})`
      )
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
      extensions: [
        StarterKit.configure({
          bulletList: {
            keepMarks: true,
            keepAttributes: false,
            HTMLAttributes: {
              class: 'list-disc pl-6',
            },
          },
          orderedList: {
            keepMarks: true,
            keepAttributes: false,
            HTMLAttributes: {
              class: 'list-decimal pl-6',
            },
          },
          listItem: {
            HTMLAttributes: {
              class: 'leading-relaxed',
            },
          },
        }),
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: 'text-blue-600 hover:underline',
            rel: 'noopener noreferrer',
            target: '_blank',
          },
        }),
        CustomImage,
        Dropcursor,
      ],
      content: content || '<p></p>',
      onUpdate: ({ editor }) => {
        const html = editor.getHTML()
        const markdown = htmlToMarkdown(html)
        onMarkdownChange(markdown)
      },
      editorProps: {
        attributes: {
          class: 'min-h-[300px] p-4 outline-none prose max-w-none dark:prose-invert',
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

  // 处理图片上传
  const handleImageUpload = async (file: File) => {
    if (!editor) return

    try {
      // 显示加载占位符
      editor.commands.setImage({
        src: '',
        alt: '上传中...',
      })

      // 上传图片到服务器
      const url = await uploadImage(file)

      // 替换为实际图片URL
      editor.chain().focus().setImage({ src: url }).run()

      return url
    } catch (error) {
      console.error('上传图片失败:', error)
      // 移除加载占位符
      editor.commands.deleteSelection()
      return null
    }
  }

  // 触发文件输入
  const triggerImageUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  // 处理文件选择
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !editor) return

    const file = e.target.files[0]
    await handleImageUpload(file)

    // 重置input以允许选择相同文件
    e.target.value = ''
  }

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
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <MenuBar editor={editor} onImageUpload={triggerImageUpload} />

      {editor && (
        <BubbleMenu
          editor={editor}
          className="flex items-center rounded-md border border-gray-200 bg-white p-1 shadow-lg"
        >
          <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`rounded p-1 ${editor.isActive('bold') ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
            title="加粗"
          >
            <strong>B</strong>
          </button>
          <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`rounded p-1 ${editor.isActive('italic') ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
            title="斜体"
          >
            <em>I</em>
          </button>
          <button
            onClick={() => {
              const previousUrl = editor.getAttributes('link').href
              const url = window.prompt('URL', previousUrl || 'https://')

              if (url === null) return

              if (url === '') {
                editor.chain().focus().extendMarkRange('link').unsetLink().run()
                return
              }

              editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
            }}
            className={`rounded p-1 ${editor.isActive('link') ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
            title="添加链接"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </BubbleMenu>
      )}

      <div ref={editorRef} className="min-h-[300px] p-4" />
    </div>
  )
}

export default TiptapEditorXxx
