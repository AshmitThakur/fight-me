export const postsHref = (topic: string) => `/posts?${new URLSearchParams({ topic })}`;
export const newMapHref = (topic: string) => `/map/new?${new URLSearchParams({ topic })}`;
export const debateMapHref = (slug: string) => `/map/new?${new URLSearchParams({ debate: slug })}`;
export const mapHref = (slug: string) => `/map/${slug}`;
