'use client'

import React, { useRef, useState } from 'react'
import Toolbar from '@/components/editor/Toolbar'
import Preview from '@/components/editor/Preview'
import { domToMarkdown } from '@/lib/editor/domToMarkdown'

// 引入所有样式
import '@/styles/editor/base.css'
import '@/styles/editor/heading.css'
import '@/styles/editor/bold.css'

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = useState('# This is a h1 tag')
  const editorRef = useRef<HTMLDivElement>(null)

  // 强制光标始终在末尾
  const enforceCursorAtEnd = () => {
    const editor = editorRef.current
    if (!editor) return
    const selection = window.getSelection()
    if (!selection) return

    const range = document.createRange()
    range.selectNodeContents(editor)
    range.collapse(false)
    selection.removeAllRanges()
    selection.addRange(range)
  }

  // 输入后更新 Markdown
  const handleInput = () => {
    if (!editorRef.current) return
    const md = domToMarkdown(editorRef.current)
    setMarkdown(md)
    enforceCursorAtEnd()
  }

  // 应用格式
  const applyFormat = (tag: 'strong' | 'h1' | 'h2' | 'h3' | 'h4') => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    if (range.collapsed) return

    // 标题单独处理
    if (tag.startsWith('h')) {
      const wrapper = document.createElement(tag)
      wrapper.textContent = range.toString()
      range.deleteContents()
      range.insertNode(wrapper)
    } else {
      // 普通粗体
      let parent = selection.anchorNode?.parentElement
      while (parent) {
        if (['H1', 'H2', 'H3', 'H4'].includes(parent.tagName)) return
        parent = parent.parentElement
      }

      const wrapper = document.createElement(tag)
      wrapper.appendChild(range.extractContents())
      range.insertNode(wrapper)
    }

    editorRef.current?.normalize()
    handleInput()
  }

  return (
    <div className="editor-container">
      <div className="editor-left">
        <Toolbar
          onHeading={(level) => applyFormat(('h' + level) as 'h1' | 'h2' | 'h3' | 'h4')}
          onBold={() => applyFormat('strong')}
        />
        <div
          ref={editorRef}
          className="editor-content"
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onClick={enforceCursorAtEnd}
        >
          <h1>This is a h1 tag</h1>
        </div>
      </div>

      <div className="editor-right">
        <Preview markdown={markdown} />
      </div>
    </div>
  )
}
