import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  articlesApi,
  type CreateArticleRequest,
  type UpdateArticleRequest,
} from "../api/articles.api";

// Query Keys
export const articleKeys = {
  all: ["articles"] as const,
  lists: () => [...articleKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) =>
    [...articleKeys.lists(), params] as const,
  details: () => [...articleKeys.all, "detail"] as const,
  detail: (slug: string) => [...articleKeys.details(), slug] as const,
};

// Get all articles with pagination
export function useArticles(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  return useQuery({
    queryKey: articleKeys.list(params),
    queryFn: () => articlesApi.getAll(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Get single article by slug
export function useArticle(slug: string) {
  return useQuery({
    queryKey: articleKeys.detail(slug),
    queryFn: () => articlesApi.getBySlug(slug),
    enabled: !!slug,
    staleTime: 0, // No caching - always fetch fresh data
    gcTime: 0, // Garbage collect immediately (don't keep in cache)
  });
}

// Create article mutation
export function useCreateArticle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (article: CreateArticleRequest) => articlesApi.create(article),
    onSuccess: (newArticle) => {
      // Invalidate and refetch articles list
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
      // Add the new article to cache
      queryClient.setQueryData(articleKeys.detail(newArticle.slug), newArticle);
    },
    onError: (error) => {
      console.error("Failed to create article:", error);
    },
  });
}

// Update article mutation
export function useUpdateArticle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: UpdateArticleRequest;
    }) => articlesApi.update(id, updates),
    onSuccess: (updatedArticle) => {
      // Update the article in cache
      queryClient.setQueryData(
        articleKeys.detail(updatedArticle.slug),
        updatedArticle
      );
      // Invalidate articles list to reflect changes
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
    onError: (error) => {
      console.error("Failed to update article:", error);
    },
  });
}

// Delete article mutation
export function useDeleteArticle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (slug: string) => articlesApi.delete(slug),
    onSuccess: (_, slug) => {
      // Remove article from cache
      queryClient.removeQueries({ queryKey: articleKeys.detail(slug) });
      // Invalidate articles list
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
      // Invalidate featured articles (home page)
      queryClient.invalidateQueries({
        queryKey: [...articleKeys.lists(), "featured"],
      });
    },
    onError: (error) => {
      console.error("Failed to delete article:", error);
    },
  });
}

// Grant contribution rights mutation
export function useGrantContributionRights() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, userId }: { slug: string; userId: string }) =>
      articlesApi.grantContributionRights(slug, userId),
    onSuccess: (_, { slug }) => {
      // Invalidate the specific article to refetch updated data
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(slug) });
    },
    onError: (error) => {
      console.error("Failed to grant contribution rights:", error);
    },
  });
}

// Get user's own articles (including drafts)
export function useMyArticles(params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: [...articleKeys.lists(), "my-articles", params],
    queryFn: () => articlesApi.getMyArticles(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Get featured articles
export function useFeaturedArticles() {
  return useQuery({
    queryKey: [...articleKeys.lists(), "featured"],
    queryFn: () => articlesApi.getFeatured(),
    staleTime: 5 * 60 * 1000, // 5 minutes - featured articles don't change as frequently
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
}

// Get published articles by author (public view)
export function useArticlesByAuthor(
  authorId: string,
  params?: { page?: number; limit?: number }
) {
  return useQuery({
    queryKey: [...articleKeys.lists(), "by-author", authorId, params],
    queryFn: () => articlesApi.getByAuthor(authorId, params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    enabled: !!authorId,
  });
}
