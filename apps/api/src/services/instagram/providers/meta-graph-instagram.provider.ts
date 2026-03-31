import type { InstagramProvider, InstagramProviderPost } from './instagram-provider.interface';

export interface MetaGraphInstagramProviderOptions {
  endpoint: string;
  secret: string;
  instagramId: string;
  limit: number;
}

export class MetaGraphInstagramProvider implements InstagramProvider {
  public readonly name = 'meta' as const;

  constructor(private readonly options: MetaGraphInstagramProviderOptions) {}

  async fetchPosts(): Promise<InstagramProviderPost[]> {
    const response = await fetch(this.options.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-dailyprofit-internal-secret': this.options.secret,
      },
      body: JSON.stringify({
        instagram_id: this.options.instagramId,
        limit: this.options.limit,
      }),
    });

    if (!response.ok) {
      throw new Error(`Instagram captions provider request failed (${response.status}).`);
    }

    const payload = (await response.json()) as {
      code?: string;
      msg?: string;
      data?: Array<{ id?: string; caption?: string }>;
    };

    const posts = (payload.data ?? [])
      .filter((item) => Boolean(item.id))
      .map((item) => {
        const postId = String(item.id);
        const permalink = `https://www.instagram.com/p/${postId}/`;

        return {
          externalId: postId,
          caption: item.caption ?? '',
          publishedAt: new Date(),
          mediaUrl: permalink,
          permalink,
          mediaType: 'unknown' as const,
          rawData: item as Record<string, unknown>,
        };
      });

    return posts;
  }
}
