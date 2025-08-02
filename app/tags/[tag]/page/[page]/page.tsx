import { slug } from 'github-slugger'
import { allCoreContent, CoreContent } from 'pliny/utils/contentlayer'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { notFound } from 'next/navigation'
import { fetchTagData } from 'app/lib/tags'
import { fetchBlogsData } from 'app/lib/blog'
import { Blog } from 'contentlayer/generated'

const POSTS_PER_PAGE = 3

export const generateStaticParams = async () => {
  const tagCounts = await fetchTagData()
  return Object.keys(tagCounts).flatMap((tag) => {
    const postCount = tagCounts[tag]
    const totalPages = Math.max(1, Math.ceil(postCount / POSTS_PER_PAGE))
    return Array.from({ length: totalPages }, (_, i) => ({
      tag: encodeURI(tag),
      page: (i + 1).toString(),
    }))
  })
}

export default async function TagPage(props: { params: Promise<{ tag: string; page: string }> }) {
  const params = await props.params
  const tag = decodeURI(params.tag)
  const title = tag[0].toUpperCase() + tag.split(' ').join('-').slice(1)
  const pageNumber = parseInt(params.page)

  const blogData = await fetchBlogsData({ page_size: POSTS_PER_PAGE, tag: tag, page: pageNumber })
  const blogs = blogData.blogs
  const displayPosts: CoreContent<Blog>[] = allCoreContent(blogs as Blog[])
  const totalPages = Math.ceil(blogData.total / POSTS_PER_PAGE)

  // Return 404 for invalid page numbers or empty pages
  if (pageNumber <= 0 || pageNumber > totalPages || isNaN(pageNumber)) {
    return notFound()
  }
  const pagination = {
    currentPage: pageNumber,
    totalPages: totalPages,
  }
  const tagCounts = await fetchTagData()

  return (
    <ListLayout
      displayPosts={displayPosts}
      pagination={pagination}
      title={title}
      tagData={tagCounts}
    />
  )
}
