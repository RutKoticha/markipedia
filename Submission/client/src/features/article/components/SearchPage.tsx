import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useSearchArticles, useAllTags } from "../hooks/useSearchQueries";

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  const query = searchParams.get("q") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const {
    data: searchResults,
    isLoading: isSearchLoading,
    error: searchError,
  } = useSearchArticles({
    q: query,
    tags: selectedTags,
    page,
    limit: 10,
  });

  const {
    data: allTags = [],
    isLoading: isTagsLoading,
    error: tagsError,
  } = useAllTags();

  useEffect(() => {
    const tagsParam = searchParams.get("tags");
    if (tagsParam) {
      setSelectedTags(tagsParam.split(","));
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams = new URLSearchParams();
    if (searchQuery.trim()) {
      newParams.set("q", searchQuery.trim());
    }
    if (selectedTags.length > 0) {
      newParams.set("tags", selectedTags.join(","));
    }
    newParams.set("page", "1");
    setSearchParams(newParams);
  };

  const handleTagToggle = (tag: string) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];

    setSelectedTags(newTags);

    const newParams = new URLSearchParams(searchParams);
    if (newTags.length > 0) {
      newParams.set("tags", newTags.join(","));
    } else {
      newParams.delete("tags");
    }
    newParams.set("page", "1");
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", newPage.toString());
    setSearchParams(newParams);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Search Articles</h1>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        <div className="flex gap-8">
          {/* Sidebar - Tag Filters */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
              <h3 className="font-semibold mb-4">Filter by Tags</h3>

              {isTagsLoading ? (
                <p className="text-gray-500 text-sm">Loading tags...</p>
              ) : tagsError ? (
                <p className="text-red-500 text-sm">Error loading tags</p>
              ) : Array.isArray(allTags) && allTags.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {allTags.map((tag) => (
                    <label
                      key={tag}
                      className="flex items-center cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag)}
                        onChange={() => handleTagToggle(tag)}
                        className="mr-2"
                      />
                      <span className="text-sm">{tag}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No tags available</p>
              )}

              {selectedTags.length > 0 && (
                <button
                  onClick={() => {
                    setSelectedTags([]);
                    const newParams = new URLSearchParams(searchParams);
                    newParams.delete("tags");
                    newParams.set("page", "1");
                    setSearchParams(newParams);
                  }}
                  className="mt-4 text-sm text-blue-600 hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Main Content - Search Results */}
          <div className="flex-1">
            {isSearchLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Searching...</p>
              </div>
            ) : searchError ? (
              <div className="text-center py-8">
                <p className="text-red-600">
                  Error searching articles. Please try again.
                </p>
              </div>
            ) : !searchResults || searchResults.total === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {query || selectedTags.length > 0
                    ? "No articles found matching your search criteria."
                    : "Enter a search term or select tags to find articles."}
                </p>
              </div>
            ) : (
              <>
                {/* Results Summary */}
                <div className="mb-6">
                  <p className="text-gray-600">
                    Found {searchResults.total} article
                    {searchResults.total !== 1 ? "s" : ""}
                    {query && ` for "${query}"`}
                    {selectedTags.length > 0 &&
                      ` tagged with: ${selectedTags.join(", ")}`}
                  </p>
                </div>

                {/* Search Results */}
                <div className="space-y-6">
                  {searchResults.articles.map((article) => (
                    <div
                      key={article._id}
                      className="bg-white rounded-lg border border-gray-200 p-6"
                    >
                      <Link
                        to={`/articles/${article.slug}`}
                        className="text-xl font-semibold text-gray-900 hover:text-blue-600 block mb-2"
                      >
                        {article.title}
                      </Link>

                      <div className="flex items-center text-sm text-gray-600 mb-3">
                        <span>
                          By {article.author?.displayName || "Unknown Author"}
                        </span>
                        <span className="mx-2">•</span>
                        <span>
                          {new Date(article.createdAt).toLocaleDateString()}
                        </span>
                        <span className="mx-2">•</span>
                        <span>{article.viewCount || 0} views</span>
                      </div>

                      {article.content && (
                        <p
                          className="text-gray-700 mb-4 overflow-hidden"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical" as const,
                          }}
                        >
                          {article.content.substring(0, 200)}
                          {article.content.length > 200 && "..."}
                        </p>
                      )}

                      {article.tags && article.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {article.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`inline-block px-2 py-1 text-xs rounded ${
                                selectedTags.includes(tag)
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {searchResults.totalPages > 1 && (
                  <div className="mt-8 flex justify-center">
                    <div className="flex space-x-2">
                      {page > 1 && (
                        <button
                          onClick={() => handlePageChange(page - 1)}
                          className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                        >
                          Previous
                        </button>
                      )}

                      {Array.from(
                        { length: searchResults.totalPages },
                        (_, i) => i + 1
                      )
                        .filter((p) => Math.abs(p - page) <= 2)
                        .map((pageNum) => (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-3 py-1 text-sm border rounded ${
                              pageNum === page
                                ? "bg-blue-600 text-white border-blue-600"
                                : "border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            {pageNum}
                          </button>
                        ))}

                      {page < searchResults.totalPages && (
                        <button
                          onClick={() => handlePageChange(page + 1)}
                          className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                        >
                          Next
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
