import React, { useEffect, useState } from 'react';
import { ExternalLink, Newspaper } from 'lucide-react';
import { Badge, Card, EmptyState, Skeleton } from '../../../components/ui';
import { fetchCricketNews } from '../services/matchesService';

function formatRelativeTime(isoString) {
  if (!isoString) return 'Recent';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function LatestNewsSection() {
  const [articles, setArticles] = useState([]);
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCricketNews()
      .then((res) => {
        if (!active) return;
        setArticles(res.articles || []);
        setSource(res.source || null);
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featured = articles[0] || null;
  const rest = articles.slice(1, 4);

  return (
    <section aria-label="Latest cricket news" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Newspaper className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Latest Cricket News
          </h2>
        </div>
        {source && <Badge tone="neutral">{source}</Badge>}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <Skeleton className="md:col-span-6 h-56" />
          <Skeleton className="md:col-span-6 h-56" />
        </div>
      ) : articles.length === 0 ? (
        <Card>
          <EmptyState
            icon={Newspaper}
            title="Cricket news unavailable right now"
            description="External cricket news feed could not be reached. Live matches and scores remain active above."
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Featured Story */}
            {featured && (
              <a
                href={featured.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ borderColor: 'var(--color-border)' }}
                className="md:col-span-6 border-b md:border-b-0 md:border-r p-4 sm:p-5 flex flex-col justify-between gap-3 hover:bg-[var(--color-surface-secondary)] transition-colors group"
              >
                <div className="space-y-3">
                  <div
                    style={{ backgroundColor: 'var(--color-surface-secondary)' }}
                    className="h-36 rounded-[var(--radius-sm)] overflow-hidden"
                  >
                    <img
                      src={featured.imageUrl || '/images/cricket-pitch-hero.jpg'}
                      alt={featured.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        Top Story · {featured.source}
                      </span>
                      <span
                        className="tabular-nums text-[11px]"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {formatRelativeTime(featured.publishedAt)}
                      </span>
                    </div>
                    <h3
                      className="text-sm sm:text-base font-bold leading-snug group-hover:underline"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {featured.title}
                    </h3>
                    {featured.summary && (
                      <p
                        className="text-xs mt-1.5 line-clamp-2 leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {featured.summary}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1 text-xs font-semibold"
                  style={{ color: 'var(--color-primary)' }}
                >
                  <span>Read full story</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            )}

            {/* Headline List */}
            <div className="md:col-span-6 p-4 sm:p-5">
              <ul className="kb-divide-y">
                {rest.map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <div
                          className="text-xs sm:text-sm font-semibold leading-snug group-hover:underline"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {item.title}
                        </div>
                        <div
                          className="text-[11px] mt-0.5 tabular-nums"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {item.source} · {formatRelativeTime(item.publishedAt)}
                        </div>
                      </div>
                      <ExternalLink
                        className="w-3.5 h-3.5 shrink-0 mt-1 opacity-60 group-hover:opacity-100"
                        style={{ color: 'var(--color-primary)' }}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}
    </section>
  );
}

