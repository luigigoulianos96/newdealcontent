import type { InstagramProvider, InstagramProviderPost } from './instagram-provider.interface';

export class MockInstagramProvider implements InstagramProvider {
  public readonly name = 'mock' as const;

  async fetchPosts(): Promise<InstagramProviderPost[]> {
    const now = Date.now();

    return [
      {
        externalId: 'mock_001',
        caption: 'Νέο ακίνητο στον Βόλο. Κωδ. 4-653. Δείτε περισσότερα στο bio.',
        publishedAt: new Date(now - 2 * 60 * 60 * 1000),
        mediaUrl: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0',
        permalink: 'https://www.instagram.com/p/mock_001/',
        mediaType: 'image',
        rawData: { source: 'mock' },
      },
      {
        externalId: 'mock_002',
        caption: 'Premium listing update - Code 3-677 - contact us for private viewing.',
        publishedAt: new Date(now - 26 * 60 * 60 * 1000),
        mediaUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
        permalink: 'https://www.instagram.com/p/mock_002/',
        mediaType: 'carousel',
        rawData: { source: 'mock' },
      },
      {
        externalId: 'mock_003',
        caption: 'Κωδικός: 1-689. Επαγγελματικό ακίνητο στο κέντρο.',
        publishedAt: new Date(now - 72 * 60 * 60 * 1000),
        mediaUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858',
        permalink: 'https://www.instagram.com/p/mock_003/',
        mediaType: 'video',
        rawData: { source: 'mock' },
      },
    ];
  }
}
