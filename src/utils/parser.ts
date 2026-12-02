import matter from 'gray-matter';
import { FIXED_CATEGORIES, type FixedCategory } from './constants';

export interface TocItem {
  id: string;
  level: 1 | 2 | 3;
  text: string;
}

export interface ParsedBookInput {
  title: string;
  description: string;
  pubDate: string;
  category?: FixedCategory;
  tags: string[];
  author: string;
  content: string;
  wordCount: number;
  toc: TocItem[];
}

export function slugifyHeading(text: string, index: number): string {
  const clean = text
    .trim()
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
    .replace(/\s+/g, '-');
  return `sec-${index + 1}-${clean || 'chapter'}`;
}

export function extractTocFromMarkdown(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const toc: TocItem[] = [];
  let inCodeBlock = false;

  lines.forEach((line, idx) => {
    if (/^\s*```/.test(line)) {
      inCodeBlock = !inCodeBlock;
      return;
    }
    if (inCodeBlock) return;

    const match = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    if (match) {
      const level = match[1].length as 1 | 2 | 3;
      const text = match[2].replace(/[#*`]/g, '').trim();
      if (text) {
        toc.push({
          id: slugifyHeading(text, idx),
          level,
          text,
        });
      }
    }
  });

  return toc;
}

export function countReadableWords(text: string): number {
  const stripped = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~\-\[\]()]/g, ' ')
    .trim();
  const cjkChars = stripped.match(/[\u4e00-\u9fa5]/g) || [];
  const latinWords =
    stripped
      .replace(/[\u4e00-\u9fa5]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean) || [];
  return cjkChars.length + latinWords.length;
}

function normalizeCategory(input: unknown): FixedCategory | undefined {
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim();
  return (FIXED_CATEGORIES as readonly string[]).includes(trimmed)
    ? (trimmed as FixedCategory)
    : undefined;
}

export function parseBookFileContent(
  rawText: string,
  fallbackFileName: string,
  defaultCategory?: FixedCategory
): ParsedBookInput {
  const baseName = fallbackFileName.replace(/\.(md|mdx|txt)$/i, '').trim() || '未命名典籍';
  let data: Record<string, unknown> = {};
  let body = rawText;

  try {
    const parsed = matter(rawText);
    if (parsed && typeof parsed.content === 'string') {
      data = parsed.data || {};
      body = parsed.content;
    }
  } catch {
    body = rawText;
  }

  const title =
    typeof data.title === 'string' && data.title.trim() ? data.title.trim() : baseName;
  const description =
    typeof data.description === 'string' && data.description.trim()
      ? data.description.trim()
      : `${title} —— 个人数字图书馆收录文本，仅供个人学习与阅读。`;
  const pubDate =
    typeof data.pubDate === 'string' && data.pubDate.trim()
      ? data.pubDate.trim()
      : new Date().toISOString().slice(0, 10);

  const category = normalizeCategory(data.category) || defaultCategory;

  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof data.tags === 'string'
      ? data.tags
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [category || '个人藏书'];

  const author =
    typeof data.author === 'string' && data.author.trim()
      ? data.author.trim()
      : '个人收录';

  const toc = extractTocFromMarkdown(body);
  const wordCount =
    typeof data.wordCount === 'number' && Number.isFinite(data.wordCount)
      ? Math.max(0, Math.floor(data.wordCount))
      : countReadableWords(body);

  return {
    title,
    description,
    pubDate,
    category,
    tags,
    author,
    content: body,
    wordCount,
    toc,
  };
}