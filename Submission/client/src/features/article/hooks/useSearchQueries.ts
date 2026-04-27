import { useQuery } from "@tanstack/react-query";
import { searchApi, type SearchParams } from "../api/search.api";

// Query Keys
export const searchKeys = {
  all: ["search"] as const,
  searches: () => [...searchKeys.all, "searches"] as const,
  search: (params: SearchParams) => [...searchKeys.searches(), params] as const,
  tags: () => [...searchKeys.all, "tags"] as const,
};

// Search articles hook
export function useSearchArticles(
  params: SearchParams,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: searchKeys.search(params),
    queryFn: () => searchApi.searchArticles(params),
    enabled: enabled && (!!params.q || !!params.tags?.length),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Get all available tags hook
export function useAllTags() {
  return useQuery({
    queryKey: searchKeys.tags(),
    queryFn: searchApi.getAllTags,
    staleTime: 10 * 60 * 1000, // 10 minutes - tags don't change frequently
  });
}
