import { allCoreContent, CoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { genPageMetadata } from 'app/seo'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { fetchTagData } from 'app/lib/tags'
import { fetchBlogsData } from 'app/lib/blog'
import { Blog } from 'contentlayer/generated'

const POSTS_PER_PAGE = 3

export const metadata = genPageMetadata({ title: 'Blog' })

export default async function BlogPage(props: { searchParams: Promise<{ page: string }> }) {
  const blogData = await fetchBlogsData({ page_size: POSTS_PER_PAGE })
  const blogs = blogData.blogs

  const displayPosts: CoreContent<Blog>[] = allCoreContent(blogs as Blog[])
  const totalPages = Math.ceil(blogData.total / POSTS_PER_PAGE)

  const pagination = {
    currentPage: 1,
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
