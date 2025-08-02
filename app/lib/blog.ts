export async function fetchBlogsData({
  page = 1,
  page_size = 10,
  tag = '',
}: {
  page?: number
  page_size?: number
  tag?: string
}) {
  const baseUrl = 'http://127.0.0.1:3001'
  const query = new URLSearchParams()

  if (page) query.append('page', page.toString())
  if (tag) query.append('tag', tag)
  if (page_size) query.append('page_size', page_size.toString())

  const res = await fetch(`${baseUrl}/api/blogs?${query.toString()}`, {
    cache: 'no-store',
  })

  if (!res.ok) throw new Error('Failed to fetch blogs')
  return res.json()
}
