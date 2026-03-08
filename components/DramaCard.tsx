import Link from 'next/link';
import { DramaCard as DramaCardType } from '@/lib/types';

export default function DramaCard({ drama }: { drama: DramaCardType }) {
  return (
    <Link href={`/drama/${drama.source}/${drama.id}`} className="card">
      {drama.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={drama.cover} alt={drama.title} className="thumb" />
      ) : (
        <div className="thumb placeholder">No Image</div>
      )}
      <div className="meta">
        <p className="source">{drama.source}</p>
        <h3>{drama.title}</h3>
      </div>
    </Link>
  );
}
