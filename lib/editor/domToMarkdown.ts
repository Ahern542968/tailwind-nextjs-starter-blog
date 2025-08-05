export function domToMarkdown(container: HTMLElement): string {
  const traverse = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || ''
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement
      const content = Array.from(el.childNodes).map(traverse).join('')

      switch (el.tagName) {
        // 处理标题
        case 'H1':
          return `# ${content}\n\n`
        case 'H2':
          return `## ${content}\n\n`
        case 'H3':
          return `### ${content}\n\n`
        case 'H4':
          return `#### ${content}\n\n`
        case 'P':
          return `${content}\n\n`

        // 处理粗体
        case 'STRONG':
          return `**${content}**`

        default:
          return content
      }
    }

    return ''
  }

  return traverse(container).trim()
}
