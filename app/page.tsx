import { allCoreContent, CoreContent } from 'pliny/utils/contentlayer'
import Main from './Main'
import { fetchBlogsData } from 'app/lib/blog'
import { Blog } from 'contentlayer/generated'

export default async function Page() {
  const blogData = await fetchBlogsData({})
  const blogs = blogData.blogs

  const displayPosts: CoreContent<Blog>[] = allCoreContent(blogs as Blog[])
  return <Main posts={displayPosts} />
}
