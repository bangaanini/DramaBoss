import DramaCard from '@/components/DramaCard';
import { getHomeBySource, searchAll } from '@/lib/api';
import { Source } from '@/lib/types';

const SOURCES: Source[] = ['melolo', 'dramabox', 'reelshort', 'freereels', 'netshort', 'meloshort', 'goodshort', 'dramawave'];

export default async function Home({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q?.trim() ?? '';

  const data = query
    ? { search: await searchAll(query) }
    : Object.fromEntries(await Promise.all(SOURCES.map(async (source) => [source, await getHomeBySource(source)])));

  return (
    <div>
      <header className="header">
        <h1>🎬 ShortXrama Web</h1>
        <p>Konversi dari Kotlin Jetpack Compose ke Next.js.</p>
        <form>
          <input name="q" defaultValue={query} placeholder="Cari drama..." />
          <button type="submit">Cari</button>
        </form>
      </header>

      {query ? (
        <section>
          <h2>Hasil pencarian: “{query}”</h2>
          <div className="grid">{data.search.map((drama) => <DramaCard key={`${drama.source}-${drama.id}`} drama={drama} />)}</div>
        </section>
      ) : (
        SOURCES.map((source) => (
          <section key={source}>
            <h2>{source.toUpperCase()}</h2>
            <div className="grid">
              {(data[source] as Awaited<ReturnType<typeof getHomeBySource>>).map((drama) => (
                <DramaCard key={`${drama.source}-${drama.id}`} drama={drama} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
