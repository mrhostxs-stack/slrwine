import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { BlogPost, formatBlogDate } from '../data/catalog';
import { GoldEffervescence } from './CellarAtmosphere';

interface BlogViewProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
}

export function BlogView({ posts, onSelectPost }: BlogViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeCategory !== 'ALL' && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [posts, activeCategory, searchQuery]);

  const showLeadBanner = activeCategory === 'ALL' && !searchQuery.trim() && filteredPosts.length > 0;
  const leadPost = showLeadBanner ? filteredPosts[0] : null;
  const gridPosts =
    showLeadBanner && filteredPosts.length > 1 ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="min-h-screen bg-[#130D09] pb-20 pt-24 text-[#F5EFE6] sm:pb-28 sm:pt-32">
      {/* Editorial Hero Header */}
      <section className="relative overflow-hidden border-b border-[#C9A25B]/16 pb-12 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 h-[380px] opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 60% 55% at 50% 25%, rgba(201,162,91,0.18) 0%, rgba(110,20,35,0.12) 48%, transparent 78%)',
          }}
        />
        <GoldEffervescence count={6} />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#C9A25B]">
              The Cellar Journal
            </p>
            <h1 className="slr-gold-text mt-3 font-display text-3xl font-semibold tracking-[0.04em] sm:text-5xl">
              Stories &amp; Tasting Notes
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#C9B9A3] sm:text-base">
              Curated essays on single malt craftsmanship, grand cru cellaring, glassware rituals, and seasonal pairings from our sommeliers.
            </p>
          </motion.div>

          {/* Category Filter Strip + Quiet Search */}
          <div className="mt-10 flex flex-col gap-4 border-t border-[#C9A25B]/14 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="slr-no-scrollbar -mx-5 flex items-center gap-6 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                      active ? 'text-[#E3C180]' : 'text-[#9E8E7B] hover:text-[#F5EFE6]'
                    }`}
                  >
                    {cat === 'ALL' ? 'All Articles' : cat}
                    {active && (
                      <motion.span
                        layoutId="slr-blog-cat-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25B]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9E8E7B]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search journal..."
                aria-label="Search blog articles"
                className="w-full rounded-full border border-[#C9A25B]/25 bg-[#1A120C] py-2.5 pl-10 pr-4 text-sm text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none sm:text-xs"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Editorial Content */}
      <div className="mx-auto max-w-[1440px] px-5 pt-12 sm:px-6 sm:pt-14 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        {/* Featured Lead Story */}
        {leadPost && (
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelectPost(leadPost)}
            className="group mb-14 grid cursor-pointer grid-cols-1 overflow-hidden rounded-2xl border border-[#C9A25B]/22 bg-[#1A120C] shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-colors hover:border-[#E3C180]/48 lg:grid-cols-12"
          >
            <div className="relative overflow-hidden bg-[#130D09] lg:col-span-7">
              {leadPost.coverImage ? (
                <img
                  src={leadPost.coverImage}
                  alt={leadPost.coverImageAlt || leadPost.title}
                  className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="flex aspect-[16/10] h-full w-full items-center justify-center bg-[#201711]">
                  <BookOpen size={42} className="text-[#C9A25B]/45" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#1A120C]/55"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-5 lg:p-11">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#D8B46E]">{leadPost.category}</span>
                  <span className="text-[#6F5E4D]">·</span>
                  <span className="text-[#9E8E7B]">{leadPost.readTimeMinutes} min read</span>
                  <span className="text-[#6F5E4D]">·</span>
                  <span className="text-[#9E8E7B]">{formatBlogDate(leadPost.publishedDate)}</span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-medium leading-snug text-[#F5EFE6] transition-colors group-hover:text-[#F0D7A2] sm:text-3xl">
                  {leadPost.title}
                </h2>

                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#B8A896] sm:text-[15px]">
                  {leadPost.excerpt}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#C9A25B]/16 pt-5 text-xs">
                <div>
                  <p className="font-medium text-[#E5D8C5]">{leadPost.authorName}</p>
                  {leadPost.authorRole && (
                    <p className="mt-0.5 text-[11px] text-[#9E8E7B]">{leadPost.authorRole}</p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F0D7A2] transition-transform duration-200 group-hover:translate-x-1">
                  Read article
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </motion.article>
        )}

        {/* 3-Column Clean Editorial Card Grid (adapted from reference layout into dark espresso & gold) */}
        {gridPosts.length === 0 ? (
          <div className="rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] p-14 text-center">
            <BookOpen size={32} className="mx-auto text-[#8F7E6C]" />
            <h2 className="mt-4 font-display text-xl text-[#F5EFE6]">No matching articles</h2>
            <p className="mt-2 text-sm text-[#9E8E7B]">
              Try clearing your search or selecting another journal category.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('ALL');
                setSearchQuery('');
              }}
              className="slr-btn-glass mt-6 cursor-pointer px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Show All Articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {gridPosts.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.52, delay: Math.min(idx * 0.06, 0.24), ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelectPost(post)}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/18 bg-[#1A120C] shadow-[0_18px_46px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E3C180]/45 hover:shadow-[0_24px_54px_rgba(0,0,0,0.55)]"
              >
                {/* Clean Top 4:3 Editorial Photo */}
                <div className="relative overflow-hidden bg-[#130D09]">
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt={post.coverImageAlt || post.title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#201711]">
                      <BookOpen size={30} className="text-[#C9A25B]/40" />
                    </div>
                  )}
                </div>

                {/* Card Copy Body */}
                <div className="flex flex-1 flex-col p-6">
                  {/* Quiet Unboxed Metadata Row */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                    <span className="font-semibold text-[#D8B46E]">{post.category}</span>
                    <span aria-hidden="true" className="text-[#6F5E4D]">·</span>
                    <span className="text-[#9E8E7B]">{post.readTimeMinutes} min read</span>
                    <span aria-hidden="true" className="text-[#6F5E4D]">·</span>
                    <span className="text-[#9E8E7B]">{formatBlogDate(post.publishedDate)}</span>
                  </div>

                  {/* Serif Display Headline */}
                  <h2 className="mt-3.5 line-clamp-3 font-display text-[21px] font-medium leading-[1.3] text-[#F5EFE6] transition-colors group-hover:text-[#F0D7A2]">
                    {post.title}
                  </h2>

                  {/* Concise 2–3 Line Excerpt */}
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[#B8A896]">
                    {post.excerpt}
                  </p>

                  {/* Hairline Footer: Author & Read article -> */}
                  <div className="mt-6 flex items-center justify-between border-t border-[#C9A25B]/16 pt-4 text-[13px]">
                    <span className="truncate pr-3 text-[#9E8E7B]">{post.authorName}</span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#F0D7A2] transition-transform duration-200 group-hover:translate-x-1">
                      Read article
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
