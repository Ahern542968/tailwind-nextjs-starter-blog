import React from 'react'

interface PreviewProps {
  markdown: string
}

export default function Preview({ markdown }: PreviewProps) {
  return <pre>{markdown}</pre>
}
