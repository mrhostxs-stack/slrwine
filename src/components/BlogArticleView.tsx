import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Check, Link2, MessageCircle } from 'lucide-react';
import { BlogPost, ContactSettings, formatBlogDate } from '../data/catalog';
import { buildWhatsAppLink } from '../lib/cart';
import { sanitizeBlogHtml } from '../lib/sanitizeHtml';

interface BlogArticleViewProps {
  post: BlogPost | null;
  allPosts: BlogPost[];
  contact: ContactSettings;
  onBack: () => void;
  onSelectPost: (post: BlogPost) => void;
}

export function BlogArticleView({
  post,
  allPosts,
  contact,
  onBack,
  onSelectPost,
}: BlogArticleViewProps) {
  const [copied, setCopied] = useState(false);

  if (!post) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#130D09] px-5 pt-24 text-center text-[#F5EFE6]">
        <BookOpen size={36} className="text-[#C9A25B]/60" />
        <h1 className="mt-4 font-display text-3xl font-medium">Article Not Found</h1>
        <p className="mt-2 max-w-md text-sm text-[#B8A896]">
          This story may have been moved, renamed, or saved as a private draft.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="slr-btn-gold mt-7 cursor-pointer px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
        >
          Back to Journal
        </button>
      </div>
    );
  }

  const shareUrl = `${window.location.origin}/blog/${encodeURIComponent(post.slug)}`;
  const waHref = buildWhatsAppLink(
    contact,
    `Thought you might enjoy this article from SLR Spirits: "${post.title}" — ${shareUrl}`
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const related = allPosts
    .filter((p) => p.id !== post.id && p.slug !== post.slug)
    .sort((a, b) => {
      const aMatch = a.category === post.category ? 1 : 0;
      const bMatch = b.category === post.category ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const cleanHtml = sanitizeBlogHtml(post.contentHtml);

  return (
    <article className="min-h-screen bg-[#130D09] pb-24 pt-24 text-[#F5EFE6] sm:pt-32">
      {/* Top Article Header */}
      <div className="mx-auto max-w-[820px] px-5 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A25B] transition-colors hover:text-[#F5EFE6]"
        >
          <ArrowLeft size={14} />
          Back to Journal
        </button>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7"
        >
          {/* Quiet Metadata Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#D8B46E]">{post.category}</span>
            <span aria-hidden="true" className="text-[#6F5E4D]">·</span>
            <span className="text-[#9E8E7B]">{post.readTimeMinutes} min read</span>
            <span aria-hidden="true" className="text-[#6F5E4D]">·</span>
            <span className="text-[#9E8E7B]">{formatBlogDate(post.publishedDate)}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.2] tracking-[0.02em] text-[#F5EFE6] sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-5 text-base leading-relaxed text-[#C9B9A3] sm:text-lg">
            {post.excerpt}
          </p>

          {/* Author & Share Strip */}
          <div className="mt-8 flex flex-col gap-4 border-y border-[#C9A25B]/18 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#F5EFE6]">{post.authorName}</p>
              {post.authorRole && (
                <p className="text-xs text-[#9E8E7B]">{post.authorRole}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="slr-btn-glass inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-medium"
              >
                {copied ? <Check size={13} className="text-[#7FD1B2]" /> : <Link2 size={13} />}
                {copied ? 'Link Copied' : 'Copy Link'}
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="slr-btn-whatsapp inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
              >
                <MessageCircle size={13} />
                Share
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Hero Featured Photo */}
      {post.coverImage && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-10 max-w-[1040px] px-5 sm:px-6"
        >
          <div className="overflow-hidden rounded-2xl border border-[#C9A25B]/25 bg-[#1A120C] shadow-[0_26px_64px_rgba(0,0,0,0.55)]">
            <img
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
          {post.coverImageAlt && (
            <p className="mt-3 text-center text-xs text-[#9E8E7B]">{post.coverImageAlt}</p>
          )}
        </motion.div>
      )}

      {/* Rich-Text Sanitized Article Body */}
      <div className="mx-auto mt-12 max-w-[780px] px-5 sm:px-6">
        <div
          className="slr-prose"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />

        {/* Keywords / Topics */}
        {post.keywords && post.keywords.length > 0 && (
          <div className="mt-14 border-t border-[#C9A25B]/18 pt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E8E7B]">
              Topics
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {post.keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full border border-[#C9A25B]/28 bg-[#1A120C] px-3.5 py-1 text-xs text-[#E3C180]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Related Stories */}
      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-[1440px] border-t border-[#C9A25B]/16 px-5 pt-14 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B]">
                Continue Reading
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#F5EFE6] sm:text-3xl">
                More from the Cellar Journal
              </h2>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="hidden cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E3C180] hover:text-[#F5EFE6] sm:inline-flex"
            >
              View All
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectPost(item)}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/18 bg-[#1A120C] transition-all duration-300 hover:-translate-y-1 hover:border-[#E3C180]/45"
              >
                <div className="overflow-hidden bg-[#130D09]">
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.coverImageAlt || item.title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#201711]">
                      <BookOpen size={28} className="text-[#C9A25B]/40" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                    <span className="font-semibold text-[#D8B46E]">{item.category}</span>
                    <span className="text-[#6F5E4D]">·</span>
                    <span className="text-[#9E8E7B]">{item.readTimeMinutes} min read</span>
                    <span className="text-[#6F5E4D]">·</span>
                    <span className="text-[#9E8E7B]">{formatBlogDate(item.publishedDate)}</span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 font-display text-lg font-medium leading-snug text-[#F5EFE6] group-hover:text-[#F0D7A2]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 line-clamp-2 flex-1 text-sm text-[#B8A896]">
                    {item.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#C9A25B]/16 pt-3.5 text-[13px]">
                    <span className="text-[#9E8E7B]">{item.authorName}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#F0D7A2]">
                      Read article
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
