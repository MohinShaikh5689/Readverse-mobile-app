import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import {
  apiClient,
  AuthorDetails,
  BookCollectionResponse,
  BookCollectionSummary,
  BookDetails,
  BookListItem,
  BooksByCategoryResponse,
  CategoriesResponse,
  Category,
  CategoryDetails,
  MangaChapterSummary,
  MangaInfo,
  MangaSearchResponse,
  MangaSearchResult,
  MangaSource,
  Page,
  SummaryDetails
} from '../utils/api';

// Query Keys
export const queryKeys = {
  pages: {
    all: ['pages'] as const,
    bySlug: (slug: string) => ['pages', slug] as const,
    home: () => ['pages', 'home'] as const,
  },
  books: {
    all: ['books'] as const,
    collection: (id: string, language: string) => ['books', 'collections', id, language] as const,
    collectionsByIds: (ids: string[], language: string) => ['books', 'collections', 'by-ids', ids.sort().join(','), language] as const,
    byId: (id: string) => ['books', id] as const,
    byCategoryIds: (ids: string[], language: string, page: number) => ['books', 'by-category-ids', ids.sort().join(','), language, page] as const,
    byAuthorIds: (ids: string[], language: string, page: number) => ['books', 'by-author-ids', ids.sort().join(','), language, page] as const,
    summaries: (bookSlug: string, language: string) => ['books', bookSlug, 'summaries', language] as const,
  },
  authors: {
    all: ['authors'] as const,
    byIds: (ids: string[], language: string) => ['authors', 'by-ids', ids.sort().join(','), language] as const,
  },
  categories: {
    all: ['categories'] as const,
    byIds: (ids: string[], language: string) => ['categories', 'by-ids', ids.sort().join(','), language] as const,
    byId: (id: string, language: string) => ['categories', id, language] as const,
    list: (page: number, language: string, limit: number) => ['categories', 'list', page, language, limit] as const,
  },
};

// Page Hooks
export function useHomePage(options?: Omit<UseQueryOptions<Page, Error>, 'queryKey' | 'queryFn'>) {
  return useQuery({
    queryKey: queryKeys.pages.home(),
    queryFn: () => apiClient.getHomePage(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

export function usePageBySlug(
  slug: string,
  options?: Omit<UseQueryOptions<Page, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.pages.bySlug(slug),
    queryFn: () => apiClient.getPageBySlug(slug),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!slug,
    ...options,
  });
}

// Book Hooks
export function useBookCollection(
  collectionId: string,
  language: string = 'en',
  options?: Omit<UseQueryOptions<BookCollectionResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.books.collection(collectionId, language),
    queryFn: () => apiClient.getBookCollection(collectionId, language, true),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!collectionId,
    ...options,
  });
}

export function useBookCollectionsByIds(
  ids: string[],
  language: string = 'en',
  options?: Omit<UseQueryOptions<BookCollectionSummary[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.books.collectionsByIds(ids, language),
    queryFn: () => apiClient.getBookCollectionsByIds(ids, language),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: ids.length > 0,
    ...options,
  });
}

export function useBook(
  bookId: string,
  language: string = 'en',
  options?: Omit<UseQueryOptions<BookDetails, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.books.byId(bookId),
    queryFn: () => apiClient.getBook(bookId, language),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!bookId,
    ...options,
  });
}

export function useBooksByCategoryIds(
  categoryIds: string[],
  language: string = 'en',
  page: number = 1,
  options?: Omit<UseQueryOptions<BooksByCategoryResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.books.byCategoryIds(categoryIds, language, page),
    queryFn: () => apiClient.getBooksByCategoryIds(categoryIds, language, page),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: categoryIds.length > 0,
    ...options,
  });
}

export function useBooksByAuthorIds(
  authorIds: string[],
  language: string = 'en',
  page: number = 1,
  options?: Omit<UseQueryOptions<BookListItem[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.books.byAuthorIds(authorIds, language, page),
    queryFn: () => apiClient.getBooksByAuthorIds(authorIds, language, page),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: authorIds.length > 0,
    ...options,
  });
}

export function useBookSummaries(
  bookSlug: string,
  language: string = 'en',
  options?: Omit<UseQueryOptions<SummaryDetails[], Error>, 'queryKey' | 'queryFn'>
) {
  console.log('useBookSummaries called with bookSlug:', bookSlug, 'language:', language);
  const summaries = useQuery({
    queryKey: queryKeys.books.summaries(bookSlug, language),
    queryFn: () => apiClient.getBookSummaries(bookSlug, language),
    staleTime: 15 * 60 * 1000, // 15 minutes - summaries don't change often
    enabled: !!bookSlug,
    ...options,
  });
  // console.log('useBookSummaries - bookSlug:', bookSlug, 'language:', language, 'summaries:', summaries);
  return summaries;
}

// Author Hooks
export function useAuthorsByIds(
  ids: string[],
  language: string = 'en',
  options?: Omit<UseQueryOptions<AuthorDetails[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.authors.byIds(ids, language),
    queryFn: () => apiClient.getAuthorsByIds(ids, language),
    staleTime: 15 * 60 * 1000, // 15 minutes - authors change less frequently
    enabled: ids.length > 0,
    ...options,
  });
}

// Category Hooks
export function useCategoriesByIds(
  ids: string[],
  language: string = 'en',
  options?: Omit<UseQueryOptions<Category[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.categories.byIds(ids, language),
    queryFn: () => apiClient.getCategoriesByIds(ids, language),
    staleTime: 15 * 60 * 1000, // 15 minutes - categories change less frequently
    enabled: ids.length > 0,
    ...options,
  });
}

export function useCategoryById(
  categoryId: string,
  language: string = 'en',
  options?: Omit<UseQueryOptions<CategoryDetails, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.categories.byId(categoryId, language),
    queryFn: () => apiClient.getCategoryById(categoryId, language),
    staleTime: 15 * 60 * 1000, // 15 minutes - categories change less frequently
    enabled: !!categoryId,
    ...options,
  });
}

export function useCategories(
  page: number = 1,
  language: string = 'en',
  limit: number = 10,
  options?: Omit<UseQueryOptions<CategoriesResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: queryKeys.categories.list(page, language, limit),
    queryFn: () => apiClient.getCategories(page, language, limit),
    staleTime: 15 * 60 * 1000, // 15 minutes - categories change less frequently
    ...options,
  });
}

// Manga Scraper API - Mangapill (manga) + Asurascans (manhwa)

const mangaQueryKeys = {
  search: (source: MangaSource, query: string) => ['manga', source, 'search', query] as const,
  info: (source: MangaSource, id: string) => ['manga', source, 'info', id] as const,
  pages: (source: MangaSource, id: string) => ['manga', source, 'pages', id] as const,
  genre: (genre: string) => ['manga', 'asurascans', 'genre', genre] as const,
};

const MANGA_API_BASE_URL =
  process.env.EXPO_PUBLIC_MANGA_API || 'https://manga-scrapper-vzbb.vercel.app';

// Ids from the scraper are source-relative paths (e.g. "manga/2/one-piece" or
// "comics/solo-leveling-a80d257e/chapter/0") and must keep their "/" separators,
// so each segment is encoded individually rather than the whole id at once.
function encodePathId(id: string): string {
  return id
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

// Mangapill images are hotlink-protected and need the scraper's referer-injecting
// proxy; Asurascans serves its CDN images directly with no such restriction.
function resolveMangaImage(source: MangaSource, url?: string): string {
  if (!url) return '';
  if (source === 'mangapill') {
    return `${MANGA_API_BASE_URL}/mangapill/images/${url}`;
  }
  return url;
}

function normalizeSearchResult(source: MangaSource, item: any): MangaSearchResult {
  return {
    id: item.id,
    title: item.title,
    image: resolveMangaImage(source, item.image),
    subheading: item.subheading,
    type: item.type,
    year: item.year,
    status: item.status,
    chapters: item.chapters,
    source,
  };
}

function normalizeGenres(genres: unknown): string[] {
  if (Array.isArray(genres)) return genres;
  if (typeof genres === 'string' && genres.length > 0) {
    return genres.split(',').map((g) => g.trim()).filter(Boolean);
  }
  return [];
}

// Mangapill doesn't give a numeric `number` field, only a "Chapter N" title, and
// Asurascans' raw chapter list is newest-first with an occasional duplicate/stray
// entry (e.g. two "Chapter 0"s) - so chapter order can't be trusted as scraped and
// must be derived and re-sorted the same way for both sources.
function extractChapterNumber(chapter: any): number | null {
  if (chapter.number !== null && chapter.number !== undefined && chapter.number !== '') {
    const parsed = parseFloat(chapter.number);
    if (!Number.isNaN(parsed)) return parsed;
  }
  const match = String(chapter.title || '').match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : null;
}

function normalizeChapters(rawChapters: any[]): MangaChapterSummary[] {
  const seenIds = new Set<string>();
  const deduped = (rawChapters || []).filter((c: any) => {
    if (!c?.id || seenIds.has(c.id)) return false;
    seenIds.add(c.id);
    return true;
  });

  return deduped
    .map((c: any) => {
      const parsedNumber = extractChapterNumber(c);
      return {
        id: c.id,
        title: c.title,
        number: c.number ?? (parsedNumber !== null ? String(parsedNumber) : null),
        date: c.date,
        _order: parsedNumber ?? -Infinity,
      };
    })
    .sort((a, b) => a._order - b._order) // oldest chapter first
    .map(({ _order, ...chapter }) => chapter);
}

function normalizeInfo(source: MangaSource, item: any): MangaInfo {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    image: resolveMangaImage(source, item.image),
    type: item.type,
    status: item.status,
    year: item.year,
    genres: normalizeGenres(item.genres),
    authors: item.author ?? item.authors,
    artists: item.artists,
    chapters: normalizeChapters(item.chapters),
    source,
  };
}

// Search manga/manhwa by query
async function searchManga(source: MangaSource, query: string): Promise<MangaSearchResponse> {
  const response = await fetch(
    `${MANGA_API_BASE_URL}/${source}/search/${encodeURIComponent(query)}`
  );
  if (!response.ok) throw new Error(`Failed to search ${source}`);
  const json = await response.json();
  return {
    status: json.status,
    results: (json.results || []).map((item: any) => normalizeSearchResult(source, item)),
  };
}

export function useSearchManga(
  source: MangaSource,
  query: string,
  options?: Omit<UseQueryOptions<MangaSearchResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: mangaQueryKeys.search(source, query),
    queryFn: () => searchManga(source, query),
    staleTime: 10 * 60 * 1000,
    enabled: !!query && query.trim().length > 0,
    ...options,
  });
}

// Get manga/manhwa info (includes chapter list) by id
async function fetchMangaInfo(source: MangaSource, id: string): Promise<MangaInfo> {
  const response = await fetch(`${MANGA_API_BASE_URL}/${source}/info/${encodePathId(id)}`);
  if (!response.ok) throw new Error(`Failed to fetch ${source} info`);
  const json = await response.json();
  return normalizeInfo(source, json.results);
}

export function useMangaInfo(
  source: MangaSource,
  id: string,
  options?: Omit<UseQueryOptions<MangaInfo, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: mangaQueryKeys.info(source, id),
    queryFn: () => fetchMangaInfo(source, id),
    staleTime: 10 * 60 * 1000,
    enabled: !!source && !!id,
    ...options,
  });
}

// Get chapter page images by chapter id
async function fetchMangaPages(source: MangaSource, chapterId: string): Promise<string[]> {
  const response = await fetch(`${MANGA_API_BASE_URL}/${source}/pages/${encodePathId(chapterId)}`);
  if (!response.ok) throw new Error(`Failed to fetch ${source} pages`);
  const json = await response.json();
  const pages: string[] = json.results || [];
  return pages.map((url) => resolveMangaImage(source, url));
}

export function useMangaPages(
  source: MangaSource,
  chapterId: string,
  options?: Omit<UseQueryOptions<string[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: mangaQueryKeys.pages(source, chapterId),
    queryFn: () => fetchMangaPages(source, chapterId),
    staleTime: 10 * 60 * 1000,
    enabled: !!source && !!chapterId,
    ...options,
  });
}

// Browse manhwa by genre (Asurascans) for the Webtoons tab
async function fetchMangaByGenre(genre: string): Promise<MangaSearchResult[]> {
  const response = await fetch(`${MANGA_API_BASE_URL}/asurascans/genres/${encodeURIComponent(genre)}`);
  if (!response.ok) throw new Error(`Failed to fetch ${genre} manhwa`);
  const json = await response.json();
  return (json.results || []).map((item: any) => normalizeSearchResult('asurascans', item));
}

export function useMangaByGenre(
  genre: string,
  options?: Omit<UseQueryOptions<MangaSearchResult[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: mangaQueryKeys.genre(genre),
    queryFn: () => fetchMangaByGenre(genre),
    staleTime: 10 * 60 * 1000,
    enabled: !!genre,
    ...options,
  });
}
