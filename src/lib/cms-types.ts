export type ContentLang = "mr" | "hi" | "en";
export type ContentKind = "text" | "html" | "image";

export interface ContentOverrideRow {
  content_key: string;
  lang: ContentLang;
  kind: ContentKind;
  value: string;
  previous_value: string | null;
  updated_by: string | null;
  updated_at: string;
}

/** Map key format: `${lang}::${content_key}` */
export type ContentOverrideMap = Record<string, { kind: ContentKind; value: string; previousValue: string | null }>;

export function overrideMapKey(contentKey: string, lang: ContentLang): string {
  return `${lang}::${contentKey}`;
}

export type PageBlockType = "heading" | "paragraph" | "image" | "quote" | "button";

export interface PageBlock {
  id: string;
  type: PageBlockType;
  mr: string;
  hi: string;
  en: string;
  /** Used by image (caption) or button (href) */
  meta?: string;
}

export interface CustomPageRecord {
  id: string;
  slug: string;
  title_mr: string;
  title_hi: string;
  title_en: string;
  subtitle_mr: string;
  subtitle_hi: string;
  subtitle_en: string;
  blocks: PageBlock[];
  is_published: boolean;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}
