import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BlogPost,
  countWordsFromHtml,
  estimateReadingTime,
  formatBlogDate,
  slugifyId,
} from '../data/catalog';
import {
  deleteBlogPost,
  fetchAllBlogsForAdmin,
  saveBlogPost,
  seedStarterBlogs,
  toggleBlogStatus,
} from '../lib/dataService';
import { compressImageFile, isValidImageUrl } from '../lib/imageCompressor';
import { RichBlogEditor } from './RichBlogEditor';

interface BlogAdminPanelProps {
  domain: string;
  onNotify: (text: string, type?: 'ok' | 'err') => void;
  onRefreshBlogs: () => Promise<void>;
  onPreviewLivePost: (slug: string) => void;
}

type EditorTab = 'content' | 'seo';

const inputClass =
  'w-full border border-[#C9A25B]/28 bg-[#130D09] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none';
const labelClass =
  'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]';

export function BlogAdminPanel({
  domain,
  onNotify,
  onRefreshBlogs,
  onPreviewLivePost,
}: BlogAdminPanelProps) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [queryText, setQueryText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Editor state
  const [editingOpen, setEditingOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>('content');
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [coverImageAlt, setCoverImageAlt] = useState('');
  const [category, setCategory] = useState<string>(BLOG_CATEGORIES[0]);
  const [authorName, setAuthorName] = useState('SLR Editorial');
  const [authorRole, setAuthorRole] = useState('Spirits Curator');
  const [publishedDate, setPublishedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [featured, setFeatured] = useState(false);

  // SEO fields
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [noindex, setNoindex] = useState(false);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const list = await fetchAllBlogsForAdmin();
      setPosts(list);
    } catch {
      onNotify('Could not load blog articles from Firestore.', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNewPost = () => {
    setIsNew(true);
    setEditingId(null);
    setSlugTouched(false);
    setEditorTab('content');
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContentHtml('<p></p>');
    setCoverImage('');
    setCoverImageAlt('');
    setCategory(BLOG_CATEGORIES[0]);
    setAuthorName('Arjun Malhotra');
    setAuthorRole('Spirits Curator');
    setPublishedDate(new Date().toISOString().slice(0, 10));
    setStatus('draft');
    setFeatured(false);
    setMetaTitle('');
    setMetaDescription('');
    setKeywordsInput('');
    setCanonicalUrl('');
    setNoindex(false);
    setEditingOpen(true);
  };

  const openEditPost = (post: BlogPost) => {
    setIsNew(false);
    setEditingId(post.id);
    setSlugTouched(true);
    setEditorTab('content');
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setContentHtml(post.contentHtml || '<p></p>');
    setCoverImage(post.coverImage || '');
    setCoverImageAlt(post.coverImageAlt || '');
    setCategory(post.category || BLOG_CATEGORIES[0]);
    setAuthorName(post.authorName || 'SLR Editorial');
    setAuthorRole(post.authorRole || '');
    setPublishedDate(post.publishedDate || new Date().toISOString().slice(0, 10));
    setStatus(post.status);
    setFeatured(Boolean(post.featured));
    setMetaTitle(post.metaTitle || '');
    setMetaDescription(post.metaDescription || '');
    setKeywordsInput((post.keywords || []).join(', '));
    setCanonicalUrl(post.canonicalUrl || '');
    setNoindex(Boolean(post.noindex));
    setEditingOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isNew && !slugTouched) {
      setSlug(val ? slugifyId(val) : '');
    }
  };

  const handleCoverUpload = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid image file.', 'err');
      return;
    }
    setUploadingCover(true);
    try {
      const compressed = await compressImageFile(file, 1080, 128000);
      setCoverImage(compressed);
      if (!coverImageAlt.trim()) {
        setCoverImageAlt(title.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '));
      }
      onNotify('Featured cover image uploaded & optimized.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Cover upload failed.', 'err');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (targetStatus?: 'draft' | 'published') => {
    const finalStatus = targetStatus ?? status;
    if (title.trim().length < 2) {
      onNotify('Please enter an article title (at least 2 characters).', 'err');
      setEditorTab('content');
      return;
    }
    if (excerpt.trim().length < 4) {
      onNotify('Please add a short excerpt summary for the blog card.', 'err');
      setEditorTab('content');
      return;
    }
    if (authorName.trim().length < 2) {
      onNotify('Please specify the author name.', 'err');
      setEditorTab('content');
      return;
    }

    const wordCount = countWordsFromHtml(contentHtml);
    const readTimeMinutes = estimateReadingTime(wordCount);
    const keywords = keywordsInput
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 15);

    setSaving(true);
    try {
      const savedId = await saveBlogPost(
        {
          id: editingId || undefined,
          slug: slug.trim() || slugifyId(title),
          title: title.trim(),
          excerpt: excerpt.trim(),
          contentHtml,
          coverImage: coverImage.trim(),
          coverImageAlt: coverImageAlt.trim(),
          category: category.trim() || 'Cellar Notes',
          authorName: authorName.trim(),
          authorRole: authorRole.trim(),
          readTimeMinutes,
          wordCount,
          publishedDate: publishedDate || new Date().toISOString().slice(0, 10),
          status: finalStatus,
          featured,
          metaTitle: metaTitle.trim(),
          metaDescription: metaDescription.trim(),
          keywords,
          canonicalUrl: canonicalUrl.trim(),
          noindex,
        },
        isNew
      );
      setStatus(finalStatus);
      setIsNew(false);
      setEditingId(savedId);
      setSlug(slug.trim() || slugifyId(title));
      await loadPosts();
      await onRefreshBlogs();
      onNotify(
        finalStatus === 'published'
          ? 'Article published live on your Blog!'
          : 'Draft saved safely to cloud.'
      );
    } catch {
      onNotify('Could not save article. Check permissions and field lengths.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (post: BlogPost) => {
    const next: 'draft' | 'published' = post.status === 'published' ? 'draft' : 'published';
    try {
      await toggleBlogStatus(post, next);
      await loadPosts();
      await onRefreshBlogs();
      onNotify(
        next === 'published'
          ? `"${post.title}" is now published.`
          : `"${post.title}" moved to drafts.`
      );
    } catch {
      onNotify('Could not update publish status.', 'err');
    }
  };

  const handleDelete = async (post: BlogPost) => {
    try {
      await deleteBlogPost(post.id);
      setConfirmDeleteId(null);
      await loadPosts();
      await onRefreshBlogs();
      onNotify(`Deleted "${post.title}".`);
    } catch {
      onNotify('Could not delete article.', 'err');
    }
  };

  const handleSeedBlogs = async () => {
    setSeeding(true);
    try {
      await seedStarterBlogs();
      await loadPosts();
      await onRefreshBlogs();
      onNotify('Starter editorial articles published to your blog.');
    } catch {
      onNotify('Failed to seed starter articles.', 'err');
    } finally {
      setSeeding(false);
    }
  };

  const filtered = posts.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    const q = queryText.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.authorName.toLowerCase().includes(q)
    );
  });

  // Live SEO preview helpers
  const effectiveMetaTitle = (metaTitle.trim() || title.trim() || 'Article Title').slice(0, 120);
  const effectiveMetaDesc = (
    metaDescription.trim() ||
    excerpt.trim() ||
    'Write a compelling meta description to improve search click-through rates.'
  ).slice(0, 260);
  const effectiveSlug = slug.trim() || slugifyId(title || 'article-slug');
  const displayDomain = domain || 'slrspirits.com';
  const keywordTags = keywordsInput
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 15);

  const metaTitleLen = (metaTitle.trim() || title.trim()).length;
  const metaDescLen = (metaDescription.trim() || excerpt.trim()).length;

  // === EDITOR VIEW ===
  if (editingOpen) {
    return (
      <div className="space-y-6">
        {/* Sticky Action Bar */}
        <div className="flex flex-col gap-3 border border-[#C9A25B]/28 bg-[#1A120C] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingOpen(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A25B]/35 px-3 py-2 text-xs font-semibold text-[#E5D8C5] hover:border-[#E3C180] hover:text-[#E3C180]"
            >
              <ArrowLeft size={14} />
              All Articles
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-medium text-[#F5EFE6]">
                {isNew ? 'New Blog Article' : 'Edit Article'}
              </p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#C9A25B]">
                Status: {status === 'published' ? 'Published' : 'Draft'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isNew && status === 'published' && (
              <button
                type="button"
                onClick={() => onPreviewLivePost(effectiveSlug)}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A25B]/35 px-3.5 py-2 text-xs font-semibold text-[#E3C180] hover:border-[#E3C180]"
              >
                <ExternalLink size={13} />
                View Live
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('draft')}
              className="cursor-pointer border border-[#C9A25B]/45 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5D8C5] hover:border-[#E3C180] hover:text-[#F0D7A2] disabled:opacity-60"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('published')}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#E3C180] bg-[#C9A25B] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60"
            >
              <Check size={14} />
              {saving ? 'Saving...' : status === 'published' && !isNew ? 'Update Live' : 'Publish Article'}
            </button>
          </div>
        </div>

        {/* Sub-Tabs: Content vs SEO */}
        <div className="flex gap-2 border-b border-[#C9A25B]/22">
          {(
            [
              { id: 'content', label: 'Article Content & Editor', icon: <FileText size={15} /> },
              { id: 'seo', label: 'SEO & Publishing Options', icon: <Globe size={15} /> },
            ] as const
          ).map((item) => {
            const active = editorTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setEditorTab(item.id)}
                className={`relative inline-flex cursor-pointer items-center gap-2 px-4 pb-3 pt-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active ? 'text-[#E3C180]' : 'text-[#9E8E7B] hover:text-[#F5EFE6]'
                }`}
              >
                {item.icon}
                {item.label}
                {active && (
                  <motion.span
                    layoutId="slr-blog-editor-tab"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A25B]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* === SUB-TAB: ARTICLE CONTENT === */}
        {editorTab === 'content' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Main Writing Column */}
            <div className="space-y-5 lg:col-span-8">
              <div>
                <label className={labelClass}>Article Headline *</label>
                <input
                  type="text"
                  maxLength={160}
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. How Oloroso Sherry Casks Shape the Depth of 18-Year Single Malts"
                  className={`${inputClass} font-display text-lg`}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                    Short Excerpt (Shown on Blog Card) *
                  </label>
                  <span className="text-[11px] tabular-nums text-[#9E8E7B]">
                    {excerpt.length}/360
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={360}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Write a concise 2–3 line teaser summarizing this article..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div>
                <label className={labelClass}>Article Body (Full Word-Style Editor)</label>
                <RichBlogEditor
                  value={contentHtml}
                  onChange={setContentHtml}
                  onNotify={onNotify}
                />
              </div>
            </div>

            {/* Right Sidebar: Cover Image & Post Details */}
            <div className="space-y-5 lg:col-span-4">
              {/* Featured Cover Image Uploader */}
              <div className="space-y-3 border border-[#C9A25B]/25 bg-[#1A120C] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                    Featured Cover Image
                  </p>
                  {coverImage && (
                    <button
                      type="button"
                      onClick={() => setCoverImage('')}
                      className="cursor-pointer text-[11px] text-[#F4B4BF] hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {coverImage && isValidImageUrl(coverImage) ? (
                  <div className="overflow-hidden rounded-lg border border-[#C9A25B]/25 bg-[#130D09]">
                    <img
                      src={coverImage}
                      alt={coverImageAlt || title || 'Cover preview'}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border border-dashed border-[#C9A25B]/35 bg-[#130D09] p-4 text-center">
                    <ImageIcon size={24} className="text-[#8F7E6C]" />
                    <p className="mt-2 text-xs text-[#9E8E7B]">
                      Recommended: 4:3 or 16:10 photo
                    </p>
                  </div>
                )}

                <label className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#E3C180] bg-[#C9A25B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#130D09] hover:bg-[#E3C180]">
                  <Upload size={14} />
                  {uploadingCover ? 'Compressing...' : 'Upload Cover Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleCoverUpload(e.target.files?.[0] ?? null);
                      e.target.value = '';
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Or paste cover image URL (https://...)"
                  className={`${inputClass} text-xs`}
                />

                <div>
                  <label className={labelClass}>Cover Image Alt Text (SEO)</label>
                  <input
                    type="text"
                    maxLength={180}
                    value={coverImageAlt}
                    onChange={(e) => setCoverImageAlt(e.target.value)}
                    placeholder="Describe the image for search & accessibility"
                    className={`${inputClass} text-xs`}
                  />
                </div>
              </div>

              {/* Post Metadata */}
              <div className="space-y-4 border border-[#C9A25B]/25 bg-[#1A120C] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                  Article Details
                </p>

                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    list="slr-blog-cats"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Single Malts"
                    className={inputClass}
                  />
                  <datalist id="slr-blog-cats">
                    {BLOG_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className={labelClass}>Author Name *</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Arjun Malhotra"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Author Role</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    placeholder="Head Spirits Curator"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Publish Date</label>
                  <input
                    type="date"
                    value={publishedDate}
                    onChange={(e) => setPublishedDate(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-[#E5D8C5]">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-[#C9A25B]"
                  />
                  <span>Feature as Lead Story on Blog Page</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* === SUB-TAB: SEO & PUBLISHING === */}
        {editorTab === 'seo' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-5 border border-[#C9A25B]/25 bg-[#1A120C] p-6 lg:col-span-7">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                    URL Slug
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlug(slugifyId(title || 'article'));
                      setSlugTouched(true);
                    }}
                    className="cursor-pointer text-[11px] text-[#E3C180] hover:underline"
                  >
                    Generate from title
                  </button>
                </div>
                <div className="flex items-stretch">
                  <span className="flex items-center border border-r-0 border-[#C9A25B]/28 bg-[#0F0A07] px-3 text-xs text-[#9E8E7B]">
                    /blog/
                  </span>
                  <input
                    type="text"
                    maxLength={128}
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                    }}
                    placeholder="guide-to-sherry-cask-single-malts"
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                    SEO Meta Title
                  </label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      metaTitleLen >= 30 && metaTitleLen <= 65
                        ? 'text-[#7FD1B2]'
                        : metaTitleLen > 65
                        ? 'text-[#F4B4BF]'
                        : 'text-[#E3C180]'
                    }`}
                  >
                    {metaTitleLen} / 60 optimal
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Defaults to article headline if left blank"
                  className={inputClass}
                />
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#291E16]">
                  <div
                    className={`h-full transition-all ${
                      metaTitleLen >= 30 && metaTitleLen <= 65
                        ? 'bg-[#3E8F72]'
                        : metaTitleLen > 65
                        ? 'bg-[#9E2438]'
                        : 'bg-[#C9A25B]'
                    }`}
                    style={{ width: `${Math.min(100, (metaTitleLen / 70) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                    SEO Meta Description
                  </label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      metaDescLen >= 110 && metaDescLen <= 165
                        ? 'text-[#7FD1B2]'
                        : metaDescLen > 165
                        ? 'text-[#F4B4BF]'
                        : 'text-[#E3C180]'
                    }`}
                  >
                    {metaDescLen} / 160 optimal
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={260}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Compelling 1–2 sentence summary shown in Google search results..."
                  className={`${inputClass} resize-none`}
                />
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#291E16]">
                  <div
                    className={`h-full transition-all ${
                      metaDescLen >= 110 && metaDescLen <= 165
                        ? 'bg-[#3E8F72]'
                        : metaDescLen > 165
                        ? 'bg-[#9E2438]'
                        : 'bg-[#C9A25B]'
                    }`}
                    style={{ width: `${Math.min(100, (metaDescLen / 180) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Focus Keywords (Comma-separated, max 15)
                </label>
                <input
                  type="text"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  placeholder="single malt scotch, sherry cask whisky, wine cellar india"
                  className={inputClass}
                />
                {keywordTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {keywordTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[#C9A25B]/30 bg-[#130D09] px-2.5 py-1 text-[11px] text-[#E3C180]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Canonical URL (Optional)</label>
                <input
                  type="url"
                  maxLength={300}
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder={`https://${displayDomain}/blog/${effectiveSlug}`}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[#C9A25B]/16 pt-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Visibility Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                    className={inputClass}
                  >
                    <option value="draft">Draft (Hidden from public)</option>
                    <option value="published">Published (Live on Blog)</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#E5D8C5]">
                    <input
                      type="checkbox"
                      checked={noindex}
                      onChange={(e) => setNoindex(e.target.checked)}
                      className="accent-[#C9A25B]"
                    />
                    <span>Discourage search indexing (noindex)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Live Previews Column */}
            <div className="space-y-5 lg:col-span-5">
              {/* Google SERP Preview */}
              <div className="border border-[#C9A25B]/25 bg-[#1A120C] p-5">
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                  <Search size={13} />
                  Google Search Preview
                </p>
                <div className="rounded-xl border border-[#C9A25B]/18 bg-[#130D09] p-4">
                  <p className="truncate text-[11px] text-[#9E8E7B]">
                    https://{displayDomain} › blog › {effectiveSlug}
                  </p>
                  <p className="mt-1 line-clamp-2 text-base font-medium leading-snug text-[#8AB4F8]">
                    {effectiveMetaTitle}
                  </p>
                  <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#C9B9A3]">
                    {effectiveMetaDesc}
                  </p>
                </div>
              </div>

              {/* OpenGraph Social Card Preview */}
              <div className="border border-[#C9A25B]/25 bg-[#1A120C] p-5">
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]">
                  <Sparkles size={13} />
                  Social Share Card Preview
                </p>
                <div className="overflow-hidden rounded-xl border border-[#C9A25B]/22 bg-[#130D09]">
                  {coverImage && isValidImageUrl(coverImage) ? (
                    <img
                      src={coverImage}
                      alt={coverImageAlt || effectiveMetaTitle}
                      className="aspect-[16/9] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-[#201711] text-xs text-[#8F7E6C]">
                      Upload a cover image to preview social card
                    </div>
                  )}
                  <div className="p-3.5">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A25B]">
                      {displayDomain}
                    </p>
                    <p className="mt-1 line-clamp-2 font-display text-sm font-medium text-[#F5EFE6]">
                      {effectiveMetaTitle}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#9E8E7B]">
                      {effectiveMetaDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // === POSTS LIST VIEW ===
  return (
    <div className="space-y-6">
      {/* Seed Starter Posts Banner when empty */}
      {!loading && posts.length === 0 && (
        <div className="flex flex-col items-start justify-between gap-4 border border-[#C9A25B]/40 bg-[#1A120C] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Database size={18} className="mt-0.5 shrink-0 text-[#E3C180]" />
            <div>
              <p className="text-sm font-semibold text-[#F5EFE6]">
                Populate Starter Journal Articles
              </p>
              <p className="mt-0.5 text-xs text-[#B8A896]">
                Import 3 curated luxury wine, whisky, and Champagne articles to edit or publish right away.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedBlogs()}
            className="cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60 whitespace-nowrap"
          >
            {seeding ? 'Importing...' : 'Import 3 Starter Posts'}
          </button>
        </div>
      )}

      {/* Search, Filter & Write New CTA */}
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search articles by title, category, author..."
            className={`${inputClass} sm:w-72`}
          />
          <div className="flex border border-[#C9A25B]/25 bg-[#130D09]">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  statusFilter === st
                    ? 'bg-[#C9A25B] text-[#130D09]'
                    : 'text-[#9E8E7B] hover:text-[#F5EFE6]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openNewPost}
          className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#E3C180] bg-[#C9A25B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#130D09] hover:bg-[#E3C180] whitespace-nowrap"
        >
          <Plus size={15} />
          Write New Article
        </button>
      </div>

      {/* Articles Table / List */}
      <div className="border border-[#C9A25B]/22 bg-[#1A120C]">
        {loading ? (
          <p className="p-10 text-center text-sm text-[#B8A896]">Loading blog articles...</p>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileText size={28} className="mx-auto text-[#7E6E5D]" />
            <p className="mt-3 text-sm text-[#C9B9A3]">
              {posts.length === 0
                ? 'No articles yet. Click "Write New Article" to compose your first post.'
                : 'No articles match your current filter.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#C9A25B]/14">
            {filtered.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-4 p-4 transition-colors hover:bg-[#221912] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded border border-[#C9A25B]/25 bg-[#130D09]">
                    {post.coverImage ? (
                      <img
                        src={post.coverImage}
                        alt={post.coverImageAlt || post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#7E6E5D]">
                        <ImageIcon size={18} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-semibold text-[#D8B46E]">{post.category}</span>
                      <span className="text-[#6F5E4D]">·</span>
                      <span className="text-[#9E8E7B]">{post.readTimeMinutes} min read</span>
                      <span className="text-[#6F5E4D]">·</span>
                      <span className="text-[#9E8E7B]">{formatBlogDate(post.publishedDate)}</span>
                      {post.featured && (
                        <Star size={12} className="fill-[#E3C180] text-[#E3C180]" />
                      )}
                    </div>
                    <h3 className="mt-1 truncate font-display text-base font-medium text-[#F5EFE6]">
                      {post.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#9E8E7B]">
                      <span>{post.authorName}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                          post.status === 'published'
                            ? 'border border-[#3E8F72]/50 bg-[#12261F] text-[#9BE3C7]'
                            : 'border border-[#C9A25B]/35 bg-[#201711] text-[#E3C180]'
                        }`}
                      >
                        {post.status}
                      </span>
                      {post.metaTitle && (
                        <span className="text-[10px] uppercase tracking-[0.1em] text-[#7FD1B2]">
                          SEO Ready
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditPost(post)}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A25B]/40 px-3 py-1.5 text-xs font-medium text-[#E3C180] hover:bg-[#C9A25B] hover:text-[#130D09]"
                  >
                    <Edit3 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(post)}
                    title={post.status === 'published' ? 'Move to Draft' : 'Publish'}
                    className="inline-flex cursor-pointer items-center gap-1 border border-[#C9A25B]/25 px-2.5 py-1.5 text-xs text-[#C9B9A3] hover:border-[#E3C180] hover:text-[#F5EFE6]"
                  >
                    {post.status === 'published' ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span className="hidden sm:inline">
                      {post.status === 'published' ? 'Unpublish' : 'Publish'}
                    </span>
                  </button>
                  {post.status === 'published' && (
                    <button
                      type="button"
                      onClick={() => onPreviewLivePost(post.slug)}
                      title="Open live article"
                      className="cursor-pointer border border-[#C9A25B]/25 p-1.5 text-[#C9B9A3] hover:border-[#E3C180] hover:text-[#E3C180]"
                    >
                      <ExternalLink size={13} />
                    </button>
                  )}
                  {confirmDeleteId === post.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleDelete(post)}
                        className="cursor-pointer border border-[#9E2438] bg-[#6E1423] px-2.5 py-1.5 text-[11px] font-semibold text-[#FFF5F6]"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer p-1.5 text-[#9E8E7B] hover:text-[#F5EFE6]"
                        aria-label="Cancel delete"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(post.id)}
                      aria-label={`Delete ${post.title}`}
                      className="cursor-pointer border border-[#9E2438]/40 p-1.5 text-[#F4B4BF] hover:bg-[#2E0E15]"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
