import { apiClient } from "../../../shared/api/client";
import type { Article } from "./articles.api";

export interface SearchParams {
  q?: string;
  tags?: string[];
  page?: number;
  limit?: number;
}

export interface SearchResult {
  articles: Article[];
  total: number;
  page: number;
  totalPages: number;
}

export const searchApi = {
  searchArticles: async (params: SearchParams): Promise<SearchResult> => {
    const searchParams = new URLSearchParams();

    if (params.q) searchParams.append("q", params.q);
    if (params.tags && params.tags.length > 0) {
      searchParams.append("tags", params.tags.join(","));
    }
    if (params.page) searchParams.append("page", params.page.toString());
    if (params.limit) searchParams.append("limit", params.limit.toString());

    const response = await apiClient.get(
      `/articles/search?${searchParams.toString()}`
    );
    return response.data.data; // Extract from nested data structure
  },

  getAllTags: async (): Promise<string[]> => {
    const response = await apiClient.get("/articles/tags");
    return response.data.data; // Extract from nested data structure
  },
};
