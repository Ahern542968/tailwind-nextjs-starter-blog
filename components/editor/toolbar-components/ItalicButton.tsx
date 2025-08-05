import React from 'react'

interface Props {
  onClick: () => void
}

export default function ItalicButton({ onClick }: Props) {
  return (
    <button
      type="button"
      className="rounded border px-2 py-1 italic hover:bg-gray-100"
      onClick={onClick}
    >
      I
    </button>
  )
}
