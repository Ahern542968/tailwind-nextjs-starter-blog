// lib/tagData.ts
export async function fetchTagData(): Promise<Record<string, number>> {
  const baseUrl = 'http://127.0.0.1:3001'
  const res = await fetch(`${baseUrl}/api/tags`, { cache: 'no-store' })
  if (!res.ok) {
    throw new Error('Failed to fetch tags')
  }
  return await res.json()
}
