export type ListingMatchStatus =
  | 'never_posted'
  | 'needs_repost'
  | 'recently_posted';

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: string;
}
