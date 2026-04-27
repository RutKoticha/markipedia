import { Link, useParams } from "react-router-dom";
import { useUser } from "../hooks/useUserQueries";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  useMyArticles,
  useArticlesByAuthor,
} from "../../article/hooks/useArticleQueries";
import { UserAvatar } from "../../../shared/components/user-avatar";

function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser, isLoading: authLoading } = useAuth();

  const profileUserId = userId || currentUser?._id || "";
  const isOwnProfile = !userId || userId === currentUser?._id;

  const { data: userData, isLoading: userLoading } = useUser(profileUserId);

  const { data: myArticlesData, isLoading: myArticlesLoading } = useMyArticles({
    page: 1,
    limit: 10,
  });

  const { data: authorArticlesData, isLoading: authorArticlesLoading } =
    useArticlesByAuthor(profileUserId, { page: 1, limit: 10 });

  const isLoading =
    authLoading ||
    userLoading ||
    (isOwnProfile ? myArticlesLoading : authorArticlesLoading);

  // Get articles based on profile type
  const publishedArticles = isOwnProfile
    ? myArticlesData?.articles?.filter(
        (article) => article.status === "published"
      ) || []
    : authorArticlesData?.articles || [];

  return (
    <main className="mt-12">
      <div className="ma  x-w-4xl mx-auto">
        {/* <!-- User Info Header --> */}
        <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left bg-white p-8 rounded-lg border border-gray-200">
          <UserAvatar
            src={userData?.avatar}
            displayName={userData?.displayName}
            className="w-32 h-32 mb-6 md:mb-0 md:mr-8"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {userData?.displayName}
            </h1>
            <p className="text-gray-500 mt-1">{userData?.email}</p>
            <p className="mt-4 text-gray-700 max-w-lg">
              Software engineer and writer passionate about open-source
              technology, web design, and minimalist aesthetics. Exploring the
              intersection of code and creativity.
            </p>
            <div className="mt-4 flex justify-center md:justify-start space-x-6 text-gray-600">
              {isOwnProfile && (
                <Link
                  to="/profile/edit"
                  className="text-blue-600 hover:underline"
                >
                  Edit Profile
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* <!-- User Articles --> */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Published Articles</h2>
          <div className="space-y-6">
            {isLoading ? (
              <div className="bg-white p-6 rounded-lg border border-gray-200 text-center">
                <p className="text-gray-500">Loading articles...</p>
              </div>
            ) : publishedArticles.length > 0 ? (
              publishedArticles.map((article) => (
                <div
                  key={article._id}
                  className="bg-white p-6 rounded-lg border border-gray-200"
                >
                  <Link
                    to={`/articles/${article.slug}`}
                    className="text-xl font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {article.title}
                  </Link>
                  <p className="text-gray-500 text-sm mt-1">
                    Published on{" "}
                    {new Date(article.updatedAt).toLocaleDateString()} •{" "}
                    {article.viewCount || 0} views
                  </p>
                  <p className="text-gray-700 mt-2">
                    {article.content?.substring(0, 150) +
                      (article.content?.length > 150 ? "..." : "")}
                  </p>
                  {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {article.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-white p-8 rounded-lg border border-gray-200 text-center">
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                  No articles published yet
                </h3>
                <p className="text-gray-500 mb-4">
                  {isOwnProfile
                    ? "You haven't published any articles yet. Create your first article!"
                    : "This user hasn't published any articles yet."}
                </p>
                {isOwnProfile && (
                  <Link
                    to="/articles/new"
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Create Article
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Profile;
