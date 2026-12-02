import type { FixedCategory, GlobalThemeMode } from './constants';
import type { TocItem } from './parser';

export type ReadingStatus = 'want' | 'reading' | 'completed';

export interface UploadedBookItem {
  id: string;
  source: 'uploaded';
  title: string;
  description: string;
  pubDate: string;
  category: FixedCategory;
  tags: string[];
  author: string;
  wordCount: number;
  toc: TocItem[];
  content: string;
  hasCover: boolean;
  coverDataUrl?: string;
  createdAt: string;
}

export interface BookUserMeta {
  status: ReadingStatus;
  rating: number;
  progress: number;
  lastReadAt?: string;
}

export interface LibraryPrefs {
  globalTheme: GlobalThemeMode;
  bookMeta: Record<string, BookUserMeta>;
  customShelves: { id: string; name: string; bookIds: string[] }[];
  collapsedGroups: string[];
  ttsVoiceName?: string;
  ttsRate?: number;
  ttsAutoPage?: boolean;
  readerFontSize?: number;
  readerLineHeight?: number;
  readerWidth?: 'narrow' | 'medium' | 'wide';
}

export interface HighlightItem {
  id: string;
  bookId: string;
  bookTitle: string;
  quote: string;
  note: string;
  createdAt: string;
}

export interface ReadingNoteItem {
  id: string;
  title: string;
  bookId?: string;
  bookTitle?: string;
  tags: string[];
  htmlContent: string;
  plainText: string;
  updatedAt: string;
}

export const PREFS_STORAGE_KEY = 'lakeside_library_prefs_v1';
export const UPLOADED_BOOKS_KEY = 'lakeside_uploaded_books_v1';
export const HIGHLIGHTS_KEY = 'lakeside_highlights_v1';
export const NOTES_KEY = 'lakeside_notes_v1';

const DB_NAME = 'LakesideLibraryMediaDB';
const DB_VERSION = 1;
const COVER_STORE = 'covers';

function openCoverDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(COVER_STORE)) {
        db.createObjectStore(COVER_STORE, { keyPath: 'bookId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCoverToIndexedDB(bookId: string, dataUrl: string): Promise<void> {
  try {
    const db = await openCoverDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(COVER_STORE, 'readwrite');
      tx.objectStore(COVER_STORE).put({ bookId, dataUrl });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function getCoverFromIndexedDB(bookId: string): Promise<string | null> {
  try {
    const db = await openCoverDB();
    const result = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(COVER_STORE, 'readonly');
      const req = tx.objectStore(COVER_STORE).get(bookId);
      req.onsuccess = () => resolve(req.result?.dataUrl || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function deleteCoverFromIndexedDB(bookId: string): Promise<void> {
  try {
    const db = await openCoverDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(COVER_STORE, 'readwrite');
      tx.objectStore(COVER_STORE).delete(bookId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export function compressCoverTo3x4(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const targetW = 450;
        const targetH = 600;
        const targetRatio = targetW / targetH;
        const srcRatio = img.width / img.height;

        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function getDefaultPrefs(): LibraryPrefs {
  return {
    globalTheme: 'day',
    bookMeta: {},
    customShelves: [],
    collapsedGroups: [],
    ttsRate: 1,
    ttsAutoPage: true,
    readerFontSize: 18,
    readerLineHeight: 1.85,
    readerWidth: 'medium',
  };
}

export function loadPrefs(): LibraryPrefs {
  if (typeof localStorage === 'undefined') return getDefaultPrefs();
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return getDefaultPrefs();
    return { ...getDefaultPrefs(), ...JSON.parse(raw) };
  } catch {
    return getDefaultPrefs();
  }
}

export function savePrefs(prefs: LibraryPrefs): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadUploadedBooks(): UploadedBookItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(UPLOADED_BOOKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUploadedBooks(books: UploadedBookItem[]): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(UPLOADED_BOOKS_KEY, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}

export function loadHighlights(): HighlightItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HIGHLIGHTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHighlights(items: HighlightItem[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(items));
}

export function loadNotes(): ReadingNoteItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveNotes(items: ReadingNoteItem[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(NOTES_KEY, JSON.stringify(items));
}

export function getBookMeta(bookId: string): BookUserMeta {
  const prefs = loadPrefs();
  return (
    prefs.bookMeta[bookId] || {
      status: 'want',
      rating: 0,
      progress: 0,
    }
  );
}

export function updateBookMeta(bookId: string, patch: Partial<BookUserMeta>): BookUserMeta {
  const prefs = loadPrefs();
  const current = prefs.bookMeta[bookId] || {
    status: 'want' as ReadingStatus,
    rating: 0,
    progress: 0,
  };
  const updated: BookUserMeta = { ...current, ...patch };
  prefs.bookMeta[bookId] = updated;
  savePrefs(prefs);
  return updated;
}

export async function deleteUploadedBookCascade(bookId: string): Promise<void> {
  const books = loadUploadedBooks().filter((b) => b.id !== bookId);
  saveUploadedBooks(books);

  const prefs = loadPrefs();
  if (prefs.bookMeta[bookId]) {
    delete prefs.bookMeta[bookId];
  }
  prefs.customShelves = prefs.customShelves.map((shelf) => ({
    ...shelf,
    bookIds: shelf.bookIds.filter((id) => id !== bookId),
  }));
  savePrefs(prefs);

  const highlights = loadHighlights().filter((h) => h.bookId !== bookId);
  saveHighlights(highlights);

  const notes = loadNotes().filter((n) => n.bookId !== bookId);
  saveNotes(notes);

  await deleteCoverFromIndexedDB(bookId);
}