'use client'

import { type TweetProps, enrichTweet, useTweet } from 'react-tweet'

import { MagicTweet, TweetNotFound, TweetSkeleton } from './react-tweet'

// Older tweets from the syndication API can miss entity arrays, which crashes enrichTweet.
// biome-ignore lint/suspicious/noExplicitAny: raw tweet payload
const normalizeTweet = (t: any): any =>
  t
    ? {
        ...t,
        display_text_range: t.display_text_range ?? [0, Array.from(t.text ?? '').length],
        entities: {
          ...(t.entities ?? {}),
          hashtags: t.entities?.hashtags ?? [],
          user_mentions: t.entities?.user_mentions ?? [],
          urls: t.entities?.urls ?? [],
          symbols: t.entities?.symbols ?? [],
        },
        quoted_tweet: t.quoted_tweet ? normalizeTweet(t.quoted_tweet) : undefined,
      }
    : t

const ClientTweetCard = ({
  id,
  apiUrl,
  fallback = <TweetSkeleton />,
  components,
  fetchOptions,
  onError,
  ...props
}: TweetProps & { className?: string }) => {
  const { data, error, isLoading } = useTweet(id, apiUrl, fetchOptions)

  if (isLoading) return fallback
  if (error || !data) {
    const NotFound = components?.TweetNotFound || TweetNotFound
    return <NotFound error={onError ? onError(error) : error} />
  }

  const tweet = normalizeTweet(data)
  try {
    enrichTweet(tweet)
  } catch {
    return <TweetNotFound />
  }

  return <MagicTweet tweet={tweet} components={components} {...props} />
}

export default ClientTweetCard
