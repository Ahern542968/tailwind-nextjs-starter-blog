import { slug } from 'github-slugger'
import { allCoreContent, CoreContent } from 'pliny/utils/contentlayer'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'
import { fetchTagData } from 'app/lib/tags'
import { fetchBlogsData } from 'app/lib/blog'
import { Blog } from 'contentlayer/generated'

const POSTS_PER_PAGE = 3

export async function generateMetadata(props: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const params = await props.params
  const tag = decodeURI(params.tag)
  return genPageMetadata({
    title: tag,
    description: `${siteMetadata.title} ${tag} tagged content`,
    alternates: {
      canonical: './',
      types: {
        'application/rss+xml': `${siteMetadata.siteUrl}/tags/${tag}/feed.xml`,
      },
    },
  })
}

export const generateStaticParams = async () => {
  const tagCounts = await fetchTagData()
  const tagKeys = Object.keys(tagCounts)
  return tagKeys.map((tag) => ({
    tag: encodeURI(tag),
  }))
}

export default async function TagPage(props: { params: Promise<{ tag: string }> }) {
  const params = await props.params
  const tag = decodeURI(params.tag)
  const title = tag[0].toUpperCase() + tag.split(' ').join('-').slice(1)

  const blogData = await fetchBlogsData({ page_size: POSTS_PER_PAGE, tag: tag })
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
      title={title}
      tagData={tagCounts}
    />
  )
}
