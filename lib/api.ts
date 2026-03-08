import { DramaCard, DramaDetail, Source } from './types';

const BASE_URL = 'https://api.sonzaix.indevs.in';

type Book = {
  drama_id?: string;
  drama_name?: string;
  thumb_url?: string;
  description?: string;
};

type ListResponse = {
  data?: Array<{ books?: Book[] }>;
};

const sourceHomeEndpoint: Record<Source, string> = {
  melolo: 'melolo/home?page=1',
  dramabox: 'dramabox/home?page=1',
  reelshort: 'reelshort/home',
  freereels: 'freereels/home?page=1',
  netshort: 'netshort/home?page=1',
  meloshort: 'meloshort/home?page=1',
  goodshort: 'goodshort/home?page=1',
  dramawave: 'dramawave/home?page=1'
};

export async function getHomeBySource(source: Source): Promise<DramaCard[]> {
  const res = await fetch(`${BASE_URL}/${sourceHomeEndpoint[source]}`, { next: { revalidate: 300 } });
  if (!res.ok) return [];
  const json = (await res.json()) as ListResponse;
  const books = (json.data ?? []).flatMap((container) => container.books ?? []);
  return books
    .filter((book) => book.drama_id && book.drama_name)
    .slice(0, 12)
    .map((book) => ({
      id: book.drama_id ?? '',
      title: book.drama_name ?? 'Untitled',
      cover: book.thumb_url ?? '',
      description: book.description,
      source
    }));
}

export async function searchAll(query: string): Promise<DramaCard[]> {
  if (!query) return [];
  const targets: Array<[Source, string]> = [
    ['melolo', `melolo/search?q=${encodeURIComponent(query)}&page=1`],
    ['dramabox', `dramabox/search?q=${encodeURIComponent(query)}&page=1`],
    ['reelshort', `reelshort/search?q=${encodeURIComponent(query)}&page=1`],
    ['freereels', `freereels/search?q=${encodeURIComponent(query)}&page=1`]
  ];

  const responses = await Promise.allSettled(
    targets.map(async ([source, path]) => {
      const res = await fetch(`${BASE_URL}/${path}`, { cache: 'no-store' });
      if (!res.ok) return [] as DramaCard[];
      const json = (await res.json()) as ListResponse;
      const books = (json.data ?? []).flatMap((container) => container.books ?? []);
      return books.slice(0, 6).map((book) => ({
        id: book.drama_id ?? '',
        title: book.drama_name ?? 'Untitled',
        cover: book.thumb_url ?? '',
        description: book.description,
        source
      }));
    })
  );

  return responses.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])).filter((x) => x.id);
}

export async function getDetail(source: Source, id: string): Promise<DramaDetail | null> {
  const detailPath: Record<Source, string> = {
    melolo: `melolo/detail/${id}`,
    dramabox: `dramabox/detail/${id}`,
    reelshort: `reelshort/detail?bookId=${id}`,
    freereels: `freereels/detail?dramaId=${id}`,
    netshort: `netshort/detail?dramaId=${id}`,
    meloshort: `meloshort/detail?dramaId=${id}`,
    goodshort: `goodshort/detail?bookId=${id}`,
    dramawave: `dramawave/detail?id=${id}`
  };

  const res = await fetch(`${BASE_URL}/${detailPath[source]}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const json = await res.json();
  const data = json.data ?? {};

  const episodesRaw = data.video_list ?? data.episode_list ?? data.chapterList ?? [];
  const episodes = episodesRaw.slice(0, 30).map((ep: any, idx: number) => ({
    id: String(ep.video_id ?? ep.episode_id ?? ep.chapterId ?? ep.id ?? idx + 1),
    label: `Episode ${ep.episode ?? ep.chapterIndex ?? idx + 1}`
  }));

  return {
    id: String(data.drama_id ?? id),
    title: String(data.drama_name ?? 'Unknown title'),
    description: String(data.description ?? 'Tidak ada deskripsi.'),
    tags: (data.tags ?? []) as string[],
    episodes,
    cover: String(data.thumb_url ?? ''),
    source
  };
}

export async function getStreamUrl(source: Source, id: string, episodeId?: string): Promise<string | null> {
  const streamPath: Record<Source, string> = {
    melolo: `melolo/stream/${episodeId ?? id}`,
    dramabox: `dramabox/stream?dramaId=${id}&episodeIndex=0`,
    reelshort: `reelshort/stream?bookId=${id}&chapterId=${episodeId ?? ''}`,
    freereels: `freereels/stream?dramaId=${id}&episode=1`,
    netshort: `netshort/stream?dramaId=${id}`,
    meloshort: `meloshort/stream?dramaId=${id}&episodeId=${episodeId ?? ''}`,
    goodshort: `goodshort/stream?bookId=${id}`,
    dramawave: `dramawave/stream?dramaId=${id}&episode=1`
  };

  const res = await fetch(`${BASE_URL}/${streamPath[source]}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const json = await res.json();
  const data = json.data ?? {};

  return (
    data.videoUrl ??
    data.playUrl ??
    data.url ??
    data.video_url ??
    data.qualities?.[0]?.url ??
    data.qualities?.[0]?.videoPath ??
    data.videoList?.[0]?.playUrl ??
    null
  );
}
