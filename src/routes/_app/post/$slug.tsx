import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Markdown } from '#/shared/components/ui/markdown'
import Hero from '#/shared/layouts/app/components/hero'
import { formatDate } from '#/utils/date'
import { imageUrl } from '#/utils/image'
import { pageMetadata } from '#/utils/seo'
import { postQueryOptions } from '#shared/queries/post.queries.ts'

export const Route = createFileRoute('/_app/post/$slug')({
  loader: ({ context: { queryClient }, params }) => {
    return queryClient.query({ ...postQueryOptions(params.slug), staleTime: 'static' })
  },
  headers: ({ params }) => ({
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=604800',
    'Vercel-Cache-Tag': `post-${params.slug}`,
  }),
  staleTime: 5 * 60_000,
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    return {
      meta: pageMetadata(loaderData.title, {
        metadata: {
          ...(loaderData.coverImageUrl ? { image: loaderData.coverImageUrl } : {}),
          ...(loaderData.excerpt ? { description: loaderData.excerpt } : {}),
          article: {
            publishedTime: loaderData.publishedAt ? loaderData.publishedAt.toISOString() : '',
            modifiedTime: loaderData.updatedAt.toISOString(),
            ...(loaderData.category ? { section: loaderData.category } : {}),
          },
        },
        overrides: [
          {
            name: 'twitter:card',
            content: 'summary_large_image',
          },
        ],
      }),
    }
  },
  component: PostPage,
})

function PostPage() {
  const { slug } = Route.useParams()
  const { data: post } = useSuspenseQuery(postQueryOptions(slug))
  return (
    <article>
      <header>
        <Hero
          variant="image"
          size="md"
          imageSrc={imageUrl(post.coverImageUrl)}
          imageAlt={`Image de couverture - Article "${post.title}"`}
          title={post.title}
          subtitle={
            post.publishedAt ? (
              <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
            ) : undefined
          }
        />
      </header>

      <div className="mx-auto prose max-w-3xl px-5 pt-12 pb-20 dark:prose-invert">
        <div className="space-y-8">
          <div>
            <span className="block text-sm font-bold uppercase">Pour diffusion immédiate —</span>
            {post.publishedAt && (
              <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
            )}
          </div>

          <Markdown content={post.content} />
        </div>
      </div>
    </article>
  )
}
