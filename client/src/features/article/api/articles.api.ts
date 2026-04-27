import { apiClient } from "../../../shared/api/client";

export interface Article {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author: {
    _id: string;
    displayName: string;
    avatar: string;
  };
  tags: string[];
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  status: "draft" | "published" | "archived";
}

export interface CreateArticleRequest {
  title: string;
  content: string;
  tags?: string[];
  status?: "draft" | "published";
}

export interface UpdateArticleRequest {
  title?: string;
  content?: string;
  tags?: string[];
  status?: "draft" | "published";
}

export interface ArticlesResponse {
  articles: Article[];
  total: number;
  page: number;
  limit: number;
}

export const articlesApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ArticlesResponse> => {
    const response = await apiClient.get("/articles", { params });
    return response.data.data;
  },

  getBySlug: async (slug: string): Promise<Article> => {
    const response = await apiClient.get(`/articles/slug/${slug}`);
    return response.data.data;
  },

  create: async (article: CreateArticleRequest): Promise<Article> => {
    const sanitizedArticle = {
      ...article,
      content:
        article.content?.replace(
          /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g,
          ""
        ) || article.content,
    };
    const response = await apiClient.post("/articles", sanitizedArticle);
    return response.data.data;
  },

  update: async (
    id: string,
    updates: UpdateArticleRequest
  ): Promise<Article> => {
    const sanitizedUpdates = {
      ...updates,
      content:
        updates.content?.replace(
          /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g,
          ""
        ) || updates.content,
    };
    const response = await apiClient.patch(`/articles/${id}`, sanitizedUpdates);
    return response.data.data;
  },

  delete: async (slug: string): Promise<void> => {
    await apiClient.delete(`/articles/slug/${slug}`);
  },

  grantContributionRights: async (
    slug: string,
    userId: string
  ): Promise<void> => {
    await apiClient.patch(`/articles/slug/${slug}/contribution-rights`, {
      userId,
    });
  },

  getMyArticles: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<ArticlesResponse> => {
    const response = await apiClient.get("/articles/my/articles", { params });
    return response.data.data;
  },

  getFeatured: async (): Promise<Article[]> => {
    const response = await apiClient.get("/articles/featured");
    return response.data.data;
  },

  getByAuthor: async (
    authorId: string,
    params?: {
      page?: number;
      limit?: number;
    }
  ): Promise<ArticlesResponse> => {
    const response = await apiClient.get(`/articles/author/${authorId}`, {
      params,
    });
    return response.data.data;
  },
};
