interface VideoItem {
  id: string;
  title: string;
  channel: string;
  publishedAt: string;
  thumbnail: string;
  url: string;
}

const YOUTUBE_FEEDS = [
  { name: 'The Game Awards', channelId: 'UCr9J4cR3S5N1q5wG0aH3p0A' },
  { name: 'IGN', channelId: 'UCKy1dAqELo0zrOtPkf0eTMw' },
  { name: 'PlayStation', channelId: 'UC-2Y8dQb0S6DtpxNgAKoJKA' },
];

function decodeXml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  return block.match(re)?.[1]?.trim() ?? '';
}

async function fetchYouTubeChannel(name: string, channelId: string): Promise<VideoItem[]> {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: { 'User-Agent': 'GTimes-Editorial-Reader/2.0' },
  });
  if (!res.ok) return [];
  const xml = await res.text();
  const entries = xml.match(/<entry[\s\S]*?<\/entry>/gi) ?? [];

  const items: VideoItem[] = [];
  for (const entry of entries.slice(0, 6)) {
    const videoId = extractTag(entry, 'yt:videoId');
    const title = decodeXml(extractTag(entry, 'title'));
    const publishedAt = extractTag(entry, 'published') || new Date().toISOString();
    if (!videoId || !title) continue;

    items.push({
      id: videoId,
      title,
      channel: name,
      publishedAt,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
    });
  }
  return items;
}

interface VercelResponseLike {
  setHeader(name: string, value: string): void;
  status(code: number): { json(body: unknown): void };
}

export default async function handler(_req: unknown, res: VercelResponseLike) {
  const settled = await Promise.allSettled(
    YOUTUBE_FEEDS.map((f) => fetchYouTubeChannel(f.name, f.channelId))
  );
  const videos: VideoItem[] = [];
  for (const r of settled) {
    if (r.status === 'fulfilled') videos.push(...r.value);
  }

  videos.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  return res.status(200).json({
    videos: videos.slice(0, 12),
    updatedAt: Date.now(),
  });
}
