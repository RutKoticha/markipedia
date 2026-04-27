import { Link } from "react-router-dom";
import { useFeaturedArticles } from "../hooks/useArticleQueries";

export function FeaturedArticles() {
  const { data: articles, isLoading, error } = useFeaturedArticles();

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-gray-100 p-4 rounded-lg">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded mb-3 w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Failed to load featured articles</p>
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No featured articles available</p>
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Featured Articles
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <Link
            key={article._id}
            to={`/articles/${article.slug}`}
            className="block bg-white p-6 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200"
          >
            <h3
              className="text-lg font-semibold text-gray-900 mb-2 overflow-hidden"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical" as const,
              }}
            >
              {article.title}
            </h3>
            <div className="flex items-center text-sm text-gray-600 mb-3">
              <span>By {article.author?.displayName || "Unknown Author"}</span>
              <span className="mx-2">•</span>
              <span>{new Date(article.createdAt).toLocaleDateString()}</span>
              <span className="mx-2">•</span>
              <span>{article.viewCount || 0} views</span>
            </div>
            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {article.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                  >
                    #{tag}
                  </span>
                ))}
                {article.tags.length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{article.tags.length - 3} more
                  </span>
                )}
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default FeaturedArticles;
