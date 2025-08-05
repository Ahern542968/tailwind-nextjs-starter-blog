'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import TurndownService from 'turndown'

// 动态导入编辑器组件，禁用SSR
const TiptapEditor = dynamic(() => import('@/components/editor/TiptapEditor.backup'), {
  ssr: false,
  loading: () => (
    <div className="animate-pulse rounded-lg border">
      <div className="h-12 rounded-t-lg border bg-gray-50 p-2" />
      <div className="flex min-h-[300px] items-center justify-center border-t p-4">
        <div className="flex flex-col items-center">
          <div className="mb-3 h-12 w-12 rounded-full bg-gray-200" />
          <div className="mb-1 h-4 w-32 rounded bg-gray-200"></div>
          <div className="h-3 w-24 rounded bg-gray-200"></div>
        </div>
      </div>
    </div>
  ),
})

// 定义博客创建所需的基本字段
interface NewBlogData {
  title: string
  summary: string
  markdown_content: string
  compiled_content: string
  tags?: string[]
  date?: string
  lastmod?: string
  draft?: boolean
}

// Toast通知组件
const Toast = ({
  title,
  description,
  variant = 'default',
  onClose,
}: {
  title: string
  description?: string
  variant?: 'default' | 'destructive'
  onClose: () => void
}) => {
  const bgColor =
    variant === 'destructive'
      ? 'bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800'
      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'

  const textColor =
    variant === 'destructive'
      ? 'text-red-800 dark:text-red-200'
      : 'text-gray-900 dark:text-gray-100'

  const descColor =
    variant === 'destructive'
      ? 'text-red-600 dark:text-red-300'
      : 'text-gray-500 dark:text-gray-400'

  return (
    <div
      className={`pointer-events-auto fixed top-4 right-4 z-50 flex w-full max-w-sm items-center rounded-lg p-4 shadow-lg transition-all ${bgColor}`}
    >
      <div className="flex-1">
        <p className={`font-medium ${textColor}`}>{title}</p>
        {description && <p className={`mt-1 text-sm ${descColor}`}>{description}</p>}
      </div>
      <button
        onClick={onClose}
        className="ml-4 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-gray-500 hover:text-gray-900 focus:ring-2 focus:ring-gray-400 focus:outline-none dark:text-gray-400 dark:hover:text-gray-100"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  )
}

export default function BlogEditorPage() {
  const router = useRouter()
  const [toasts, setToasts] = useState<
    Array<{
      id: string
      title: string
      description?: string
      variant?: 'default' | 'destructive'
    }>
  >([])

  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [draft, setDraft] = useState(false)
  const [htmlContent, setHtmlContent] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [tagInput, setTagInput] = useState('')

  // 显示toast通知
  const showToast = (toast: {
    title: string
    description?: string
    variant?: 'default' | 'destructive'
  }) => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { ...toast, id }])

    // 5秒后自动关闭
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 5000)
  }

  const handleHtmlChange = (html: string) => {
    setHtmlContent(html)
  }

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(e.target.value)
  }

  const handleAddTag = () => {
    if (tagInput.trim()) {
      const newTag = tagInput.trim()
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag])
      }
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleSave = async (publish = true) => {
    if (!title.trim()) {
      showToast({
        title: '缺少标题',
        description: '请输入博客标题',
        variant: 'destructive',
      })
      return
    }

    if (!htmlContent.trim()) {
      showToast({
        title: '缺少内容',
        description: '请添加博客内容',
        variant: 'destructive',
      })
      return
    }

    setIsSaving(true)

    try {
      // 将HTML转换为Markdown
      const turndownService = new TurndownService()
      const markdownContent = turndownService.turndown(htmlContent)

      // 创建博客对象
      const currentDate = new Date().toISOString()
      const newBlog: NewBlogData = {
        title,
        summary,
        markdown_content: markdownContent,
        compiled_content: htmlContent,
        tags: tags.length > 0 ? tags : undefined,
        date: currentDate,
        lastmod: currentDate,
        draft: !publish,
      }

      // 调用API创建博客
      const response = await fetch('/api/blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newBlog),
      })

      if (response.ok) {
        const result = await response.json()

        showToast({
          title: publish ? '博客已发布!' : '草稿已保存',
          description: publish ? '您的博客已成功发布' : '您的草稿已成功保存',
        })

        if (publish) {
          // 添加延迟让用户看到成功消息
          setTimeout(() => router.push(`/blog/${result.slug}`), 1500)
        } else {
          setTimeout(() => router.push('/dashboard'), 1500)
        }
      } else {
        const error = await response.json()
        showToast({
          title: '保存失败',
          description: error.message || '保存博客时出错',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('创建博客时出错:', error)
      showToast({
        title: '发生错误',
        description: '保存博客时发生意外错误',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen divide-y divide-gray-200 bg-gray-50 dark:divide-gray-700 dark:bg-gray-900">
      {/* Toast通知容器 */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            title={toast.title}
            description={toast.description}
            variant={toast.variant}
            onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
          />
        ))}
      </div>

      <div className="space-y-2 px-4 pt-6 pb-8 sm:px-6 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14 dark:text-gray-100">
          创建新博客
        </h1>
        <p className="max-w-3xl text-lg leading-7 text-gray-500 dark:text-gray-400">
          分享您的知识、经验和见解给社区
        </p>
      </div>

      <div className="container px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* 编辑区域 */}
          <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  标题 *
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="block w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:focus:ring-blue-600"
                  placeholder="输入博客标题..."
                />
              </div>

              <div>
                <label
                  htmlFor="summary"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  摘要
                </label>
                <textarea
                  id="summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  className="block w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:focus:ring-blue-600"
                  placeholder="博客的简要描述..."
                />
              </div>

              <div>
                <label
                  htmlFor="tags"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  标签
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="tags"
                    value={tagInput}
                    onChange={handleTagInputChange}
                    onKeyDown={handleKeyDown}
                    className="block w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:focus:ring-blue-600"
                    placeholder="输入标签后按回车或逗号"
                  />
                  <button
                    onClick={handleAddTag}
                    className="rounded-md bg-blue-600 px-4 py-2 whitespace-nowrap text-white transition hover:bg-blue-700"
                  >
                    添加
                  </button>
                </div>

                {tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-100"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-100"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div
                  id="content-label"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  内容 *
                </div>
                <div
                  aria-labelledby="content-label"
                  className="overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600"
                >
                  <TiptapEditor
                    content="<p>在此处开始撰写您的博客内容...</p>"
                    onHtmlChange={handleHtmlChange}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex cursor-pointer items-center">
                  <input
                    id="draft"
                    name="draft"
                    type="checkbox"
                    checked={draft}
                    onChange={(e) => setDraft(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 transition focus:ring-blue-500"
                  />
                  <span className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                    保存为草稿
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3 border-t border-gray-200 pt-4 dark:border-gray-700">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                取消
              </button>
              <button
                onClick={() => handleSave(false)}
                disabled={isSaving}
                className="inline-flex items-center rounded-md border border-transparent bg-gray-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? (
                  <>
                    <svg
                      className="mr-2 -ml-1 h-4 w-4 animate-spin text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    保存中...
                  </>
                ) : (
                  '保存草稿'
                )}
              </button>
              <button
                onClick={() => handleSave(true)}
                disabled={isSaving}
                className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? (
                  <>
                    <svg
                      className="mr-2 -ml-1 h-4 w-4 animate-spin text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    发布中...
                  </>
                ) : (
                  '发布博客'
                )}
              </button>
            </div>
          </div>

          {/* 预览区域 */}
          <div className="rounded-xl bg-white p-6 shadow-md dark:bg-gray-800">
            <h2 className="mb-4 text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              实时预览
            </h2>
            <div className="max-h-[calc(100vh-180px)] overflow-auto">
              <article className="prose prose-blue dark:prose-invert max-w-none">
                <header>
                  <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
                    {title || '未命名博客'}
                  </h1>

                  {tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </header>

                {summary && (
                  <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
                    <p className="text-gray-700 italic dark:text-gray-300">{summary}</p>
                  </div>
                )}

                <div
                  className="mt-6"
                  dangerouslySetInnerHTML={{
                    __html:
                      htmlContent ||
                      '<p class="text-gray-500 dark:text-gray-400">开始写作以查看预览内容...</p>',
                  }}
                />
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
