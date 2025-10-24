// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API || 'http://localhost:3000/api/v1';

// Types
export interface LocalizedText {
  title: string;
  subTitle: string;
}

export interface BlockMetadata {
  titles: {
    ar: LocalizedText;
    en: LocalizedText;
    hi: LocalizedText;
    id: LocalizedText;
  };
}

export interface BlockData {
  singleBookCollectionId?: string;
  [key: string]: any;
}

export interface Block {
  id: string;
  pageId: string;
  type: 'singleBookCollection' | string;
  viewType: 'carousel' | 'grid' | 'list' | string;
  imageUrl: string | null;
  metadata: BlockMetadata;
  order: number;
  data: BlockData;
}

export interface Author {
  id: string;
}

export interface AuthorDetails {
  authorId: string;
  name: string;
  description: string;
  language: string;
  author: {
    imageUrl: string | null;
  };
}

export interface Book {
  bookId: string;
  title: string;
  coverUrl: string | null;
  language: string;
  published: boolean;
  book: {
    authors: Author[];
  };
}

export interface BookCollectionData {
  imageUrl: string | null;
  books: string[];
}

export interface BookCollection {
  bookCollectionId: string;
  title: string;
  description: string;
  language: string;
  bookCollection: BookCollectionData;
}

export interface BookCollectionResponse {
  collection: BookCollection;
  books: Book[];
}

export interface BookCollectionSummary {
  id: string;
  title: string;
  imageUrl: string | null;
  slug: string;
  books: string[];
  translatedBookCollection: Array<{
    title: string;
    description: string;
    language: string;
  }>;
}

export interface Category {
  id: string;
  name: string;
  categorySVG: string | null;
  categoryImage: string | null;
  midImage: string | null;
  createdAt: string;
  updatedAt: string;
  slug: string;
  translations: Array<{
    name: string;
    description: string;
    language: string;
  }>;
}

export interface CategoryDetails {
  categoryId: string;
  name: string;
  description: string;
  language: string;
  category: {
    categorySVG: string | null;
    categoryImage: string | null;
    midImage: string | null;
    slug: string;
  };
}

export interface CategoriesResponse {
  categories: CategoryDetails[];
  page: number;
  limit: number;
  total: number;
}

export interface Summary {
  id: string;
  order: number;
  translatedSummary: Array<{
    title: string;
    language: string;
  }>;
}

export interface SummaryDetails {
  id: string;
  title: string;
  order: number;
  translatedSummary: Array<{
    title: string;
    content: string;
    keyTakeaways: string[];
    language: string;
    audioUrl?: string;
  }>;
}

export interface BookDetails {
  bookId: string;
  title: string;
  description: string;
  published: boolean;
  audioEnabled: boolean;
  coverUrl: string | null;
  book: {
    slug: string;
    authors: Array<{
      id: string;
    }>;
    totalDuration: number;
    categories: Array<{
      id: string;
    }>;
    summaries: Summary[];
  };
}

export interface BookListItem {
  id: string;
  title: string;
  totalDuration: number;
  slug: string;
  coverUrl: string | null;
  createdAt: string;
  updatedAt: string;
  translations: Array<{
    title: string;
    coverUrl: string | null;
  }>;
}

export interface BooksByCategoryResponse {
  books: BookListItem[];
  page: number;
  limit: number;
  total: number;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  blocks: Block[];
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// Proxy Manga/Scraper API Types
export interface ProxySearchResult {
  title: string;
  url: string;
  image: string;
  altText: string;
  rating: number;
  followers: string;
  altTitles: string;
  authorInfo: string;
  genres: string[];
  country: string;
  latestChapter: string;
  chapterUrl: string;
  lastUpdated: string;
  timeAgoText: string;
  reviews: string;
  comments: string;
  isHot: boolean;
  scrapedAt: string;
  originalImage: string;
}

export interface ProxySearchResponse {
  success: boolean;
  data: ProxySearchResult[];
  total: number;
  page: number;
  maxPages: number;
  searchTerm: string | null;
  filters: {
    genres?: string;
    language?: string;
    sortBy?: string;
  };
}

export interface MangaDetails {
  title: string;
  authors: string[];
  publishers: string[];
  genres: string[];
  readingDirection: string;
  rating: {
    score: number;
    totalVotes?: number;
  };
  description: string;
  coverImage: string;
  alternativeTitles?: string[];
  publication?: {
    status: string;
    years: string;
  };
  language?: {
    original: string;
    translatedFrom: string;
  };
}

export interface MangaChapters {
  title: string;
  number: number;
  url: string;
  mangaTitle: string;
}

export interface MangaChaptersResponse {
  chapters: MangaChapters[];
  [key: string]: any;
}

export interface MangaPage {
  pageNumber: number;
  height: number | null;
  width: number | null;
  imageUrl: string;
  proxiedImageUrl: string;
  alt: string;
}

export interface MangaPagesResponse {
  pages: MangaPage[];
  [key: string]: any;
}

export interface MangaChapterInfo {
  title: string;
  number: number | null;
  url: string;
  mangaTitle: string;
  additionalInfo: string | null;
}

export interface ProxyMangaByGenreResponse {
  success: boolean;
  data: ProxySearchResult[];
  total: number;
  page: number;
  maxPages: number;
  filters: {
    genres?: string;
    language?: string;
    sortBy?: string;
  };
}

// API Client
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Pages
  async getPageBySlug(slug: string): Promise<Page> {
    return this.request<Page>(`/pages/${slug}`);
  }

  async getHomePage(): Promise<Page> {
    return this.getPageBySlug('home');
  }

  // Book Collections
  async getBookCollection(
    collectionId: string, 
    language: string = 'en', 
    includeBooks: boolean = true
  ): Promise<BookCollectionResponse> {
    const params = new URLSearchParams({
      language,
      includeBooks: includeBooks.toString(),
    });
    return this.request<BookCollectionResponse>(
      `/book-collections/${collectionId}?${params.toString()}`
    );
  }

  async getBookCollectionsByIds(
    ids: string[],
    language: string = 'en'
  ): Promise<BookCollectionSummary[]> {
    const params = new URLSearchParams({ language });
    return this.request<BookCollectionSummary[]>(
      `/book-collections/by-ids?${params.toString()}`,
      {
        method: 'POST',
        body: JSON.stringify({ ids }),
      }
    );
  }

  // Authors
  async getAuthorsByIds(
    ids: string[],
    language: string = 'en'
  ): Promise<AuthorDetails[]> {
    const params = new URLSearchParams({ language });
    return this.request<AuthorDetails[]>(
      `/authors/by-ids?${params.toString()}`,
      {
        method: 'POST',
        body: JSON.stringify({ ids }),
      }
    );
  }

  // Categories
  async getCategoriesByIds(
    ids: string[],
    language: string = 'en'
  ): Promise<Category[]> {
    const params = new URLSearchParams({ language });
    return this.request<Category[]>(
      `/categories/by-ids?${params.toString()}`,
      {
        method: 'POST',
        body: JSON.stringify({ ids }),
      }
    );
  }

  async getCategoryById(
    categoryId: string,
    language: string = 'en'
  ): Promise<CategoryDetails> {
    const params = new URLSearchParams({ language });
    return this.request<CategoryDetails>(
      `/categories/${categoryId}?${params.toString()}`
    );
  }

  async getCategories(
    page: number = 1,
    language: string = 'en',
    limit: number = 10
  ): Promise<CategoriesResponse> {
    const params = new URLSearchParams({ 
      page: page.toString(),
      language,
      limit: limit.toString()
    });
    return this.request<CategoriesResponse>(
      `/categories?${params.toString()}`
    );
  }

  // Books
  async getBook(bookId: string, language: string = 'en'): Promise<BookDetails> {
    const params = new URLSearchParams({ language });
    return this.request<BookDetails>(`/books/${bookId}?${params.toString()}`);
  }

  async getBooksByCategoryIds(
    categoryIds: string[],
    language: string = 'en',
    page: number = 1
  ): Promise<BooksByCategoryResponse> {
    const params = new URLSearchParams({ 
      language,
      page: page.toString() 
    });
    return this.request<BooksByCategoryResponse>(
      `/books/by-category-ids?${params.toString()}`,
      {
        method: 'POST',
        body: JSON.stringify({ categoryIds }),
      }
    );
  }

  async getBooksByAuthorIds(
    authorIds: string[],
    language: string = 'en',
    page: number = 1
  ): Promise<BookListItem[]> {
    const params = new URLSearchParams({ 
      language,
      page: page.toString() 
    });
    return this.request<BookListItem[]>(
      `/books/by-author-ids?${params.toString()}`,
      {
        method: 'POST',
        body: JSON.stringify({ authorIds }),
      }
    );
  }

  async getBookSummaries(
    bookSlug: string,
    language: string = 'en'
  ): Promise<SummaryDetails[]> {
    const params = new URLSearchParams({ language });
    return this.request<SummaryDetails[]>(
      `/books/${bookSlug}/summaries?${params.toString()}`
    );
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
