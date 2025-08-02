import ListLayout from '@/layouts/ListLayoutWithTags'
import { allCoreContent, CoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { notFound } from 'next/navigation'
import { fetchTagData } from 'app/lib/tags'
import { fetchBlogsData } from 'app/lib/blog'
import { Blog } from 'contentlayer/generated'

const POSTS_PER_PAGE = 3

export const generateStaticParams = async () => {
  const blogData = await fetchBlogsData({ page_size: POSTS_PER_PAGE })
  const totalPages = Math.ceil(blogData.total / POSTS_PER_PAGE)
  const paths = Array.from({ length: totalPages }, (_, i) => ({ page: (i + 1).toString() }))
  return paths
}

export default async function Page(props: { params: Promise<{ page: string }> }) {
  const params = await props.params
  const pageNumber = parseInt(params.page as string)

  const blogData = await fetchBlogsData({ page_size: POSTS_PER_PAGE, page: pageNumber })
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
      title="All Posts"
      tagData={tagCounts}
    />
  )
}
