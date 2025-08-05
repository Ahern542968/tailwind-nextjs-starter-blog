import React from 'react'

interface Props {
  onSelect: (level: number) => void
}

export default function HeadingButton({ onSelect }: Props) {
  return (
    <select
      className="rounded border px-2 py-1"
      defaultValue="0"
      onChange={(e) => {
        const level = Number(e.target.value)
        if (level > 0) onSelect(level)
      }}
    >
      <option value="0">正文</option>
      <option value="1">H1</option>
      <option value="2">H2</option>
      <option value="3">H3</option>
      <option value="4">H4</option>
    </select>
  )
}
