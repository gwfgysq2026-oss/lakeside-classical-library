export const FIXED_CATEGORIES = [
  '中国古典',
  '现代文学',
  '刑侦文学',
  '军事文学',
  '外国文学',
  'AI创作',
  '名人传记',
  '科普文学',
] as const;

export type FixedCategory = (typeof FIXED_CATEGORIES)[number];

export interface CategoryMeta {
  id: FixedCategory;
  zh: string;
  en: string;
  themeCode:
    | 'classical-library'
    | 'modern-ivory'
    | 'detective-inkwood'
    | 'military-minimal'
    | 'sage-forest';
  themeLabelZh: string;
}

export const CATEGORY_META_MAP: Record<FixedCategory, CategoryMeta> = {
  中国古典: {
    id: '中国古典',
    zh: '中国古典',
    en: 'Classical Chinese',
    themeCode: 'classical-library',
    themeLabelZh: '复古图书馆风格',
  },
  现代文学: {
    id: '现代文学',
    zh: '现代文学',
    en: 'Modern Literature',
    themeCode: 'modern-ivory',
    themeLabelZh: '暖白纸质书风格',
  },
  刑侦文学: {
    id: '刑侦文学',
    zh: '刑侦文学',
    en: 'Crime & Mystery',
    themeCode: 'detective-inkwood',
    themeLabelZh: '墨林夜读风格',
  },
  军事文学: {
    id: '军事文学',
    zh: '军事文学',
    en: 'Military Literature',
    themeCode: 'military-minimal',
    themeLabelZh: '极简沉浸式风格',
  },
  外国文学: {
    id: '外国文学',
    zh: '外国文学',
    en: 'World Literature',
    themeCode: 'sage-forest',
    themeLabelZh: '森林鼠尾草绿风格',
  },
  AI创作: {
    id: 'AI创作',
    zh: 'AI创作',
    en: 'AI Creation',
    themeCode: 'sage-forest',
    themeLabelZh: '森林鼠尾草绿风格',
  },
  名人传记: {
    id: '名人传记',
    zh: '名人传记',
    en: 'Biography',
    themeCode: 'sage-forest',
    themeLabelZh: '森林鼠尾草绿风格',
  },
  科普文学: {
    id: '科普文学',
    zh: '科普文学',
    en: 'Popular Science',
    themeCode: 'sage-forest',
    themeLabelZh: '森林鼠尾草绿风格',
  },
};

export const COPYRIGHT_DISCLAIMER_MAIN =
  '本站收录书籍、文献及资料仅供个人学习、研究与阅读使用。未经授权，不得下载、转载、传播或用于商业目的。';

export const COPYRIGHT_DISCLAIMER_SHORT =
  '收录内容仅供个人学习研究，严禁下载、转发及用于任何商业目的。';

export const UPLOAD_CONFIRM_TEXT =
  '我确认所上传内容无版权问题，仅用于个人学习研究';

export type GlobalThemeMode = 'day' | 'night' | 'eye-care';