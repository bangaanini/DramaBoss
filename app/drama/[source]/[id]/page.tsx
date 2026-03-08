import { getDetail, getStreamUrl } from '@/lib/api';
import { Source } from '@/lib/types';
import Link from 'next/link';

export default async function DetailPage({ params }: { params: { source: Source; id: string } }) {
  const detail = await getDetail(params.source, params.id);
  if (!detail) {
    return <p>Data drama tidak ditemukan.</p>;
  }

  const streamUrl = await getStreamUrl(params.source, detail.id, detail.episodes[0]?.id);

  return (
    <article className="detail">
      <Link href="/">← Kembali</Link>
      <h1>{detail.title}</h1>
      <p className="source">Source: {detail.source}</p>
      <p>{detail.description}</p>
      <div className="tags">{detail.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>

      {streamUrl ? <video src={streamUrl} controls className="player" /> : <p>Preview video tidak tersedia.</p>}

      <h3>Daftar Episode</h3>
      <ul>
        {detail.episodes.map((episode) => (
          <li key={episode.id}>{episode.label}</li>
        ))}
      </ul>
    </article>
  );
}
