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
  MangaChaptersResponse,
  MangaDetails,
  MangaPagesResponse,
  Page,
  ProxyMangaByGenreResponse,
  ProxySearchResponse,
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

// Proxy Scraper API - Manga Hooks

const proxyQueryKeys = {
  search: {
    byQuery: (query: string) => ['proxy-manga', 'search', query] as const,
  },
  details: {
    byUrl: (url: string) => ['proxy-manga', 'details', url] as const,
  },
  chapters: {
    byUrl: (url: string) => ['proxy-manga', 'chapters', url] as const,
  },
  pages: {
    byUrl: (url: string) => ['proxy-manga', 'pages', url] as const,
  },
  byGenre: {
    list: (genre: string, page: number) => ['proxy-manga', 'genre', genre, page] as const,
  },
};

const BASE_URL = 'https://proxy-vercel-pix8.vercel.app';

// Search manga by query
async function searchProxyManga(query: string): Promise<ProxySearchResponse> {
  const response = await fetch(
    `${BASE_URL}/api/manga/search?word=${encodeURIComponent(query)}`
  );
  if (!response.ok) throw new Error('Failed to search manga');
  return response.json();
}

export function useSearchProxyManga(
  query: string,
  options?: Omit<UseQueryOptions<ProxySearchResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: proxyQueryKeys.search.byQuery(query),
    queryFn: () => searchProxyManga(query),
    staleTime: 10 * 60 * 1000,
    enabled: !!query && query.trim().length > 0,
    ...options,
  });
}

// Get manga details by URL
async function fetchMangaDetails(mangaUrl: string): Promise<MangaDetails> {
  const response = await fetch(
    `${BASE_URL}/api/manga/details?url=${encodeURIComponent(mangaUrl)}`
  );
  if (!response.ok) throw new Error('Failed to fetch manga details');
  return response.json();
}

export function useMangaDetails(
  mangaUrl: string,
  options?: Omit<UseQueryOptions<MangaDetails, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: proxyQueryKeys.details.byUrl(mangaUrl),
    queryFn: () => fetchMangaDetails(mangaUrl),
    staleTime: 10 * 60 * 1000,
    enabled: !!mangaUrl,
    ...options,
  });
}

// Get manga chapters by URL
async function fetchMangaChapters(mangaUrl: string): Promise<MangaChaptersResponse> {
  const response = await fetch(
    `${BASE_URL}/api/manga/chapters?url=${encodeURIComponent(mangaUrl)}`
  );
  if (!response.ok) throw new Error('Failed to fetch manga chapters');
  return response.json();
}

export function useMangaChapters(
  mangaUrl: string,
  options?: Omit<UseQueryOptions<MangaChaptersResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: proxyQueryKeys.chapters.byUrl(mangaUrl),
    queryFn: () => fetchMangaChapters(mangaUrl),
    staleTime: 10 * 60 * 1000,
    enabled: !!mangaUrl,
    ...options,
  });
}

// Get manga chapter pages by URL
async function fetchMangaPages(chapterUrl: string): Promise<MangaPagesResponse> {
  const response = await fetch(
    `${BASE_URL}/api/manga/chapter/pages?url=${encodeURIComponent(chapterUrl)}`
  );
  if (!response.ok) throw new Error('Failed to fetch manga pages');
  return response.json();
}

export function useMangaPages(
  chapterUrl: string,
  options?: Omit<UseQueryOptions<MangaPagesResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: proxyQueryKeys.pages.byUrl(chapterUrl),
    queryFn: () => fetchMangaPages(chapterUrl),
    staleTime: 10 * 60 * 1000,
    enabled: !!chapterUrl,
    ...options,
  });
}

// Get manga by genre (for homepage sections)
async function fetchMangaByGenre(genres: string, page: number = 1): Promise<ProxyMangaByGenreResponse> {
  const params = new URLSearchParams();
  params.append('genres', genres);
  params.append('sortby', 'field_score');
  params.append('page', page.toString());

  const response = await fetch(`${BASE_URL}/api/manga/search?${params.toString()}`);
  if (!response.ok) throw new Error(`Failed to fetch ${genres} manga`);
  return response.json();
}

export function useMangaByGenre(
  genres: string,
  page: number = 1,
  options?: Omit<UseQueryOptions<ProxyMangaByGenreResponse, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: proxyQueryKeys.byGenre.list(genres, page),
    queryFn: () => fetchMangaByGenre(genres, page),
    staleTime: 10 * 60 * 1000,
    enabled: !!genres,
    ...options,
  });
}
