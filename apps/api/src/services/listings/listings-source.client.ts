const BASE_URL = 'https://www.newdealprime.gr';

export function getListingsAsyncUrl(page = 1): string {
  return page <= 1 ? `${BASE_URL}/listings_async` : `${BASE_URL}/listings_async/page/${page}`;
}

export async function fetchListingsPageHtml(page = 1): Promise<string> {
  const url = getListingsAsyncUrl(page);

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      'User-Agent': 'newdeal-sync-bot/1.0 (+https://www.newdealprime.gr)',
    },
  });

  if (!response.ok) {
    throw new Error(`Listings source request failed: ${response.status} ${response.statusText}`);
  }

  return response.text();
}
