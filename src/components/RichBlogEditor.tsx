import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Eye,
  Highlighter,
  Image as ImageIcon,
  Indent,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Outdent,
  Palette,
  PenLine,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table as TableIcon,
  Underline,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { countWordsFromHtml, estimateReadingTime } from '../data/catalog';
import { compressImageFile, isValidImageUrl } from '../lib/imageCompressor';
import { escapeHtmlAttr, sanitizeBlogHtml } from '../lib/sanitizeHtml';

interface RichBlogEditorProps {
  value: string;
  onChange: (nextHtml: string) => void;
  onNotify?: (text: string, type?: 'ok' | 'err') => void;
}

type EditorMode = 'write' | 'html' | 'preview';

const FONT_FAMILIES = [
  { label: 'Default Font', value: '' },
  { label: 'Cinzel Display', value: 'Cinzel, Georgia, serif' },
  { label: 'Georgia Serif', value: 'Georgia, Times New Roman, serif' },
  { label: 'DM Sans Clean', value: 'DM Sans, system-ui, sans-serif' },
  { label: 'Monospace', value: 'ui-monospace, Menlo, monospace' },
];

const FONT_SIZES = [
  { label: 'Size', value: '' },
  { label: 'Small (13px)', value: '2' },
  { label: 'Normal (16px)', value: '3' },
  { label: 'Medium (18px)', value: '4' },
  { label: 'Large (22px)', value: '5' },
  { label: 'X-Large (28px)', value: '6' },
];

const HEADING_OPTIONS = [
  { label: 'Paragraph', tag: 'p' },
  { label: 'Heading 1', tag: 'h1' },
  { label: 'Heading 2', tag: 'h2' },
  { label: 'Heading 3', tag: 'h3' },
  { label: 'Heading 4', tag: 'h4' },
];

const toolbarBtn =
  'inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border border-transparent text-[#D8C9B5] transition-colors hover:border-[#C9A25B]/35 hover:bg-[#291E16] hover:text-[#F0D7A2] active:bg-[#36281E]';

const selectClass =
  'h-8 shrink-0 cursor-pointer rounded border border-[#C9A25B]/25 bg-[#130D09] px-2 text-xs text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none';

const MAX_CONTENT_BYTES = 450000;

export function RichBlogEditor({ value, onChange, onNotify }: RichBlogEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isInternalChange = useRef(false);

  const [mode, setMode] = useState<EditorMode>('write');
  const [textColor, setTextColor] = useState('#F0D7A2');
  const [highlightColor, setHighlightColor] = useState('#6E1423');
  const [activePopover, setActivePopover] = useState<'none' | 'link' | 'image' | 'table'>('none');

  // Link popover fields
  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);

  // Image popover fields
  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [imgCaption, setImgCaption] = useState('');
  const [imgAlign, setImgAlign] = useState<'center' | 'full'>('center');
  const [uploadingInline, setUploadingInline] = useState(false);

  // Table popover fields
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  // Hydrate contentEditable only when external value changes (e.g. switching article to edit)
  useEffect(() => {
    if (mode !== 'write') return;
    const el = editorRef.current;
    if (!el) return;
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    if (el.innerHTML !== value) {
      el.innerHTML = sanitizeBlogHtml(value);
    }
  }, [value, mode]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    isInternalChange.current = true;
    onChange(el.innerHTML);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      const text = sel.toString();
      if (text) setLinkLabel(text);
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const exec = (command: string, commandValue?: string) => {
    if (mode !== 'write') return;
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const applyHeading = (tag: string) => {
    exec('formatBlock', tag);
  };

  const applyFontSize = (val: string) => {
    if (!val) return;
    exec('fontSize', val);
  };

  const applyFontFamily = (font: string) => {
    if (!font) {
      exec('removeFormat');
      return;
    }
    exec('fontName', font);
  };

  const openPopover = (target: 'link' | 'image' | 'table') => {
    if (activePopover === target) {
      setActivePopover('none');
      return;
    }
    saveSelection();
    setActivePopover(target);
  };

  const insertHtmlAtCursor = (html: string) => {
    restoreSelection();
    const ok = document.execCommand('insertHTML', false, html);
    if (!ok && editorRef.current) {
      editorRef.current.innerHTML += html;
    }
    emitChange();
  };

  const handleInsertLink = () => {
    const url = linkUrl.trim();
    if (!url || !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) {
      onNotify?.('Enter a valid URL starting with https:// or /', 'err');
      return;
    }
    const label = escapeHtmlAttr(linkLabel.trim() || url);
    const safeUrl = escapeHtmlAttr(url);
    const attrs = linkNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    insertHtmlAtCursor(`<a href="${safeUrl}"${attrs}>${label}</a>`);
    setLinkUrl('');
    setLinkLabel('');
    setActivePopover('none');
    onNotify?.('Link inserted.');
  };

  const handleInlineImageUpload = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.('Please choose an image file.', 'err');
      return;
    }
    setUploadingInline(true);
    try {
      // Compress tightly so multiple inline photos fit easily inside one Firestore blog doc
      const compressed = await compressImageFile(file, 760, 75000);
      if (value.length + compressed.length > MAX_CONTENT_BYTES - 15000) {
        onNotify?.(
          'Article body is nearing the cloud storage limit. Paste an external https:// image URL instead.',
          'err'
        );
        return;
      }
      setImgUrl(compressed);
      if (!imgAlt.trim()) {
        setImgAlt(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '));
      }
      onNotify?.('Image ready — click Insert Image to place it in the article.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Image upload failed.', 'err');
    } finally {
      setUploadingInline(false);
    }
  };

  const handleInsertImage = () => {
    const src = imgUrl.trim();
    if (!isValidImageUrl(src)) {
      onNotify?.('Upload an image file or enter a valid https:// URL.', 'err');
      return;
    }
    const alt = escapeHtmlAttr(imgAlt.trim() || 'Article illustration');
    const style =
      imgAlign === 'full'
        ? 'width: 100%; border-radius: 14px;'
        : 'max-width: 82%; margin: 1.5rem auto; border-radius: 14px;';
    const caption = imgCaption.trim()
      ? `<figcaption>${escapeHtmlAttr(imgCaption.trim())}</figcaption>`
      : '';
    const html = `<figure><img src="${escapeHtmlAttr(src)}" alt="${alt}" style="${style}" />${caption}</figure><p><br></p>`;
    insertHtmlAtCursor(html);
    setImgUrl('');
    setImgAlt('');
    setImgCaption('');
    setActivePopover('none');
    onNotify?.('Image inserted into article.');
  };

  const handleInsertTable = () => {
    const rows = Math.max(2, Math.min(10, Number(tableRows) || 3));
    const cols = Math.max(2, Math.min(6, Number(tableCols) || 3));
    const headerCells = Array.from({ length: cols }, (_, c) => `<th>Header ${c + 1}</th>`).join('');
    const bodyRows = Array.from({ length: rows - 1 }, (_, r) => {
      const cells = Array.from({ length: cols }, (_, c) => `<td>Row ${r + 1} · Col ${c + 1}</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    const html = `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p><br></p>`;
    insertHtmlAtCursor(html);
    setActivePopover('none');
    onNotify?.(`Inserted ${rows}×${cols} table.`);
  };

  const words = countWordsFromHtml(value);
  const readMins = estimateReadingTime(words);
  const usagePct = Math.min(100, Math.round((value.length / MAX_CONTENT_BYTES) * 100));

  return (
    <div className="overflow-hidden border border-[#C9A25B]/30 bg-[#130D09]">
      {/* Top Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A25B]/22 bg-[#1A120C] px-3 py-2">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'write', label: 'Write', icon: <PenLine size={13} /> },
              { id: 'html', label: 'HTML Source', icon: <Code2 size={13} /> },
              { id: 'preview', label: 'Live Preview', icon: <Eye size={13} /> },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActivePopover('none');
                setMode(tab.id);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                mode === tab.id
                  ? 'bg-[#C9A25B] text-[#130D09]'
                  : 'text-[#B8A896] hover:bg-[#291E16] hover:text-[#F5EFE6]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-[#9E8E7B] tabular-nums">
          {words.toLocaleString()} words · {readMins} min read
        </span>
      </div>

      {/* Full Word-Style Formatting Toolbar */}
      {mode === 'write' && (
        <div className="relative border-b border-[#C9A25B]/20 bg-[#201711] px-2.5 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {/* Undo / Redo */}
            <button type="button" title="Undo" onClick={() => exec('undo')} className={toolbarBtn}>
              <Undo2 size={14} />
            </button>
            <button type="button" title="Redo" onClick={() => exec('redo')} className={toolbarBtn}>
              <Redo2 size={14} />
            </button>

            <span className="mx-1 h-5 w-px bg-[#C9A25B]/20" />

            {/* Headings, Font Family, Font Size */}
            <select
              aria-label="Text style"
              defaultValue="p"
              onChange={(e) => {
                applyHeading(e.target.value);
                e.target.value = 'p';
              }}
              className={selectClass}
            >
              {HEADING_OPTIONS.map((opt) => (
                <option key={opt.tag} value={opt.tag}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Font family"
              defaultValue=""
              onChange={(e) => {
                applyFontFamily(e.target.value);
                e.target.value = '';
              }}
              className={`${selectClass} hidden sm:block`}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.label} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Font size"
              defaultValue=""
              onChange={(e) => {
                applyFontSize(e.target.value);
                e.target.value = '';
              }}
              className={selectClass}
            >
              {FONT_SIZES.map((s) => (
                <option key={s.label} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <span className="mx-1 h-5 w-px bg-[#C9A25B]/20" />

            {/* Inline formatting */}
            <button type="button" title="Bold" onClick={() => exec('bold')} className={toolbarBtn}>
              <Bold size={14} />
            </button>
            <button type="button" title="Italic" onClick={() => exec('italic')} className={toolbarBtn}>
              <Italic size={14} />
            </button>
            <button type="button" title="Underline" onClick={() => exec('underline')} className={toolbarBtn}>
              <Underline size={14} />
            </button>
            <button type="button" title="Strikethrough" onClick={() => exec('strikeThrough')} className={toolbarBtn}>
              <Strikethrough size={14} />
            </button>

            <span className="mx-1 h-5 w-px bg-[#C9A25B]/20" />

            {/* Text & Highlight Color */}
            <label
              title="Text Color"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded border border-transparent px-1.5 text-[#D8C9B5] hover:border-[#C9A25B]/35 hover:bg-[#291E16]"
            >
              <Palette size={13} />
              <input
                type="color"
                value={textColor}
                onChange={(e) => {
                  setTextColor(e.target.value);
                  exec('foreColor', e.target.value);
                }}
                className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
              />
            </label>
            <label
              title="Highlight Color"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded border border-transparent px-1.5 text-[#D8C9B5] hover:border-[#C9A25B]/35 hover:bg-[#291E16]"
            >
              <Highlighter size={13} />
              <input
                type="color"
                value={highlightColor}
                onChange={(e) => {
                  setHighlightColor(e.target.value);
                  exec('hiliteColor', e.target.value);
                }}
                className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
              />
            </label>

            <span className="mx-1 h-5 w-px bg-[#C9A25B]/20" />

            {/* Alignment */}
            <button type="button" title="Align Left" onClick={() => exec('justifyLeft')} className={toolbarBtn}>
              <AlignLeft size={14} />
            </button>
            <button type="button" title="Align Center" onClick={() => exec('justifyCenter')} className={toolbarBtn}>
              <AlignCenter size={14} />
            </button>
            <button type="button" title="Align Right" onClick={() => exec('justifyRight')} className={toolbarBtn}>
              <AlignRight size={14} />
            </button>
            <button type="button" title="Justify" onClick={() => exec('justifyFull')} className={toolbarBtn}>
              <AlignJustify size={14} />
            </button>

            <span className="mx-1 h-5 w-px bg-[#C9A25B]/20" />

            {/* Lists & Indent */}
            <button type="button" title="Bullet List" onClick={() => exec('insertUnorderedList')} className={toolbarBtn}>
              <List size={14} />
            </button>
            <button type="button" title="Numbered List" onClick={() => exec('insertOrderedList')} className={toolbarBtn}>
              <ListOrdered size={14} />
            </button>
            <button type="button" title="Indent" onClick={() => exec('indent')} className={toolbarBtn}>
              <Indent size={14} />
            </button>
            <button type="button" title="Outdent" onClick={() => exec('outdent')} className={toolbarBtn}>
              <Outdent size={14} />
            </button>

            <span className="mx-1 h-5 w-px bg-[#C9A25B]/20" />

            {/* Blocks & Media */}
            <button type="button" title="Blockquote" onClick={() => exec('formatBlock', 'blockquote')} className={toolbarBtn}>
              <Quote size={14} />
            </button>
            <button type="button" title="Horizontal Rule" onClick={() => exec('insertHorizontalRule')} className={toolbarBtn}>
              <Minus size={14} />
            </button>
            <button
              type="button"
              title="Insert Link"
              onClick={() => openPopover('link')}
              className={`${toolbarBtn} ${activePopover === 'link' ? 'border-[#C9A25B]/55 bg-[#291E16] text-[#F0D7A2]' : ''}`}
            >
              <Link2 size={14} />
            </button>
            <button
              type="button"
              title="Insert Image (Upload or URL)"
              onClick={() => openPopover('image')}
              className={`${toolbarBtn} ${activePopover === 'image' ? 'border-[#C9A25B]/55 bg-[#291E16] text-[#F0D7A2]' : ''}`}
            >
              <ImageIcon size={14} />
            </button>
            <button
              type="button"
              title="Insert Table"
              onClick={() => openPopover('table')}
              className={`${toolbarBtn} ${activePopover === 'table' ? 'border-[#C9A25B]/55 bg-[#291E16] text-[#F0D7A2]' : ''}`}
            >
              <TableIcon size={14} />
            </button>
            <button type="button" title="Clear Formatting" onClick={() => exec('removeFormat')} className={toolbarBtn}>
              <RemoveFormatting size={14} />
            </button>
          </div>

          {/* Inline Link Popover */}
          {activePopover === 'link' && (
            <div className="mt-2.5 rounded-lg border border-[#C9A25B]/40 bg-[#1A120C] p-3.5 shadow-xl">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E3C180]">
                  Insert Hyperlink
                </p>
                <button
                  type="button"
                  onClick={() => setActivePopover('none')}
                  className="cursor-pointer text-[#9E8E7B] hover:text-[#F5EFE6]"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  placeholder="Display text (e.g. Explore Single Malts)"
                  className="border border-[#C9A25B]/28 bg-[#130D09] px-3 py-2 text-xs text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                />
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://slrspirits.com/collections"
                  className="border border-[#C9A25B]/28 bg-[#130D09] px-3 py-2 text-xs text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#C9B9A3]">
                  <input
                    type="checkbox"
                    checked={linkNewTab}
                    onChange={(e) => setLinkNewTab(e.target.checked)}
                    className="accent-[#C9A25B]"
                  />
                  Open in new tab
                </label>
                <button
                  type="button"
                  onClick={handleInsertLink}
                  className="cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#130D09] hover:bg-[#E3C180]"
                >
                  Insert Link
                </button>
              </div>
            </div>
          )}

          {/* Inline Image Upload / URL Popover */}
          {activePopover === 'image' && (
            <div className="mt-2.5 space-y-3 rounded-lg border border-[#C9A25B]/40 bg-[#1A120C] p-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E3C180]">
                  Insert Image into Article
                </p>
                <button
                  type="button"
                  onClick={() => setActivePopover('none')}
                  className="cursor-pointer text-[#9E8E7B] hover:text-[#F5EFE6]"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#E3C180] bg-[#C9A25B] px-4 py-2 text-xs font-semibold text-[#130D09] hover:bg-[#E3C180] whitespace-nowrap">
                  <Upload size={13} />
                  {uploadingInline ? 'Compressing...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleInlineImageUpload(e.target.files?.[0] ?? null);
                      e.target.value = '';
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={imgUrl}
                  onChange={(e) => setImgUrl(e.target.value)}
                  placeholder="Or paste image URL (https://...)"
                  className="min-w-0 flex-1 border border-[#C9A25B]/28 bg-[#130D09] px-3 py-2 text-xs text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                />
              </div>

              {imgUrl && isValidImageUrl(imgUrl) && (
                <div className="flex items-center gap-3 border border-[#C9A25B]/20 bg-[#130D09] p-2">
                  <img
                    src={imgUrl}
                    alt={imgAlt || 'Preview'}
                    className="h-14 w-20 rounded object-cover"
                  />
                  <span className="truncate text-[11px] text-[#9BE3C7]">
                    Image ready to insert
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  value={imgAlt}
                  onChange={(e) => setImgAlt(e.target.value)}
                  placeholder="Alt text (for SEO)"
                  className="border border-[#C9A25B]/28 bg-[#130D09] px-3 py-2 text-xs text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                />
                <input
                  type="text"
                  value={imgCaption}
                  onChange={(e) => setImgCaption(e.target.value)}
                  placeholder="Caption (optional)"
                  className="border border-[#C9A25B]/28 bg-[#130D09] px-3 py-2 text-xs text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                />
                <select
                  value={imgAlign}
                  onChange={(e) => setImgAlign(e.target.value as 'center' | 'full')}
                  className="border border-[#C9A25B]/28 bg-[#130D09] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none"
                >
                  <option value="center">Centered (82% width)</option>
                  <option value="full">Full Width (100%)</option>
                </select>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleInsertImage}
                  className="cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#130D09] hover:bg-[#E3C180]"
                >
                  Insert Image
                </button>
              </div>
            </div>
          )}

          {/* Inline Table Popover */}
          {activePopover === 'table' && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C9A25B]/40 bg-[#1A120C] p-3.5 shadow-xl">
              <div className="flex items-center gap-3 text-xs text-[#E5D8C5]">
                <label className="flex items-center gap-1.5">
                  Rows
                  <input
                    type="number"
                    min={2}
                    max={10}
                    value={tableRows}
                    onChange={(e) => setTableRows(Number(e.target.value))}
                    className="w-16 border border-[#C9A25B]/28 bg-[#130D09] px-2 py-1 text-xs tabular-nums text-[#F5EFE6]"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  Columns
                  <input
                    type="number"
                    min={2}
                    max={6}
                    value={tableCols}
                    onChange={(e) => setTableCols(Number(e.target.value))}
                    className="w-16 border border-[#C9A25B]/28 bg-[#130D09] px-2 py-1 text-xs tabular-nums text-[#F5EFE6]"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivePopover('none')}
                  className="cursor-pointer px-3 py-1.5 text-[11px] text-[#9E8E7B] hover:text-[#F5EFE6]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleInsertTable}
                  className="cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#130D09] hover:bg-[#E3C180]"
                >
                  Insert Table
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Editor Canvas / HTML Source / Live Preview */}
      {mode === 'write' && (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          data-placeholder="Start crafting your article here — use the toolbar above for headings, fonts, colors, images, tables, quotes, and links..."
          className="slr-prose slr-editor-surface min-h-[420px] max-h-[68vh] overflow-y-auto px-5 py-6 focus:outline-none sm:px-8"
        />
      )}

      {mode === 'html' && (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          aria-label="HTML Source"
          className="min-h-[420px] max-h-[68vh] w-full resize-y bg-[#0F0A07] p-5 font-mono text-xs leading-relaxed text-[#E3C180] focus:outline-none"
        />
      )}

      {mode === 'preview' && (
        <div
          className="slr-prose min-h-[420px] max-h-[68vh] overflow-y-auto bg-[#160F0A] px-5 py-7 sm:px-8"
          dangerouslySetInnerHTML={{
            __html:
              sanitizeBlogHtml(value) ||
              '<p style="color:#7e6e5d">Nothing written yet — switch to Write to compose your article.</p>',
          }}
        />
      )}

      {/* Bottom Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C9A25B]/20 bg-[#1A120C] px-4 py-2 text-[11px] text-[#9E8E7B]">
        <span>Rich Word editor · Safe HTML sanitized automatically</span>
        <div className="flex items-center gap-2.5 tabular-nums">
          <span>Storage: {usagePct}%</span>
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#291E16]">
            <div
              className={`h-full transition-all ${
                usagePct > 85 ? 'bg-[#9E2438]' : usagePct > 65 ? 'bg-[#E3C180]' : 'bg-[#3E8F72]'
              }`}
              style={{ width: `${usagePct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
