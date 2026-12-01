import type { CanonFeed, CanonNowItem } from "./canonFeed";

export const CANON_PUBLIC_ORIGIN = "https://dev.maxwellyoung.info";

export interface PublicCanonArt {
  src: string;
  url: string;
  w: number;
  h: number;
}

export interface PublicCanonNowItem extends Omit<CanonNowItem, "art"> {
  art?: PublicCanonArt;
}

export interface PublicCanonFeed extends Omit<CanonFeed, "now"> {
  origin: string;
  now: PublicCanonNowItem[];
}

export function buildPublicCanonPayload(
  feed: CanonFeed,
  origin = CANON_PUBLIC_ORIGIN,
): PublicCanonFeed {
  const version = encodeURIComponent(feed.generatedAt);
  return {
    ...feed,
    origin,
    now: feed.now.map((item) => ({
      ...item,
      art: item.art
        ? {
            ...item.art,
            url: `${origin}${item.art.src}?v=${version}`,
          }
        : undefined,
    })),
  };
}
