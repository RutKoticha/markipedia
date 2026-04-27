import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useUser } from "../hooks/useUserQueries";
import {
  useMyArticles,
  useDeleteArticle,
} from "../../article/hooks/useArticleQueries";
import { Badge } from "../../../shared/components/ui/badge";
import { toast } from "sonner";

function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: userData, isLoading: userLoading } = useUser(user?._id || "");
  const { data: myArticlesData, isLoading: articlesLoading } = useMyArticles({
    page: 1,
    limit: 10,
  });
  const deleteArticle = useDeleteArticle();
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  const isLoading = authLoading || userLoading || articlesLoading;

  const handleDeleteArticle = async (slug: string, title: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${title}"? This action cannot be undone.`
      )
    ) {
      try {
        setDeletingSlug(slug);
        await deleteArticle.mutateAsync(slug);
        toast.success("Article deleted successfully!");
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete article. Please try again.");
      } finally {
        setDeletingSlug(null);
      }
    }
  };

  if (isLoading) {
    return (
      <main className="mt-12">
        <div className="flex justify-center items-center min-h-64">
          <div className="text-lg text-gray-600">Loading dashboard...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="mt-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Your Dashboard</h1>
        <Link
          to="/articles/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Write New Article
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Articles</h3>
          <p className="text-3xl font-bold mt-1">
            {myArticlesData?.total || 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">User Profile</h3>
          <p className="text-lg font-semibold mt-1">
            {user?.displayName || "N/A"}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">User Email</h3>
          <p className="text-lg font-semibold mt-1">{user?.email || "N/A"}</p>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Manage Articles</h2>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 font-semibold text-sm">Title</th>
                <th className="p-4 font-semibold text-sm">Status</th>
                <th className="p-4 font-semibold text-sm">Views</th>
                <th className="p-4 font-semibold text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {myArticlesData?.articles?.length ? (
                myArticlesData.articles.map((article) => (
                  <tr key={article._id}>
                    <td className="p-4">
                      <Link
                        to={`/articles/${article.slug}`}
                        className="text-gray-900 hover:text-blue-600 font-medium"
                      >
                        {article.title}
                      </Link>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={
                          article.status === "published"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          article.status === "published"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {article.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-gray-500">
                      {article.viewCount || 0}
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <Link
                          to={`/articles/${article.slug}/edit`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/articles/${article.slug}`}
                          className="text-green-600 hover:underline text-sm"
                        >
                          View
                        </Link>
                        <button
                          onClick={() =>
                            handleDeleteArticle(article.slug, article.title)
                          }
                          disabled={deletingSlug === article.slug}
                          className="text-red-600 hover:underline text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingSlug === article.slug
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    {isLoading ? "Loading articles..." : "No articles yet. "}
                    {!isLoading && (
                      <Link
                        to="/articles/new"
                        className="text-blue-600 hover:underline"
                      >
                        Create your first article!
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
