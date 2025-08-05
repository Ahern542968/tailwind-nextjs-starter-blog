import React from 'react'

interface Props {
  onClick: () => void
}

export default function BoldButton({ onClick }: Props) {
  return (
    <button
      type="button"
      className="rounded border px-2 py-1 font-bold hover:bg-gray-100"
      onClick={onClick}
    >
      B
    </button>
  )
}
