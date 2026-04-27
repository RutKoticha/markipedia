import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useArticle } from "../hooks/useArticleQueries";
import { UserAvatar } from "../../../shared/components/user-avatar";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function setTheme(theme: string) {
  document.body.className = "theme-" + theme;
  document
    .querySelectorAll(".theme-btn")
    .forEach((btn) => btn.classList.remove("button-active"));
  const activeBtn = document.querySelector(".theme-btn." + theme);
  if (activeBtn) activeBtn.classList.add("button-active");
}

function ArticleView() {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();

  const {
    data: articleData,
    isLoading,
    error,
    isError,
  } = useArticle(slug || "");

  // Handle error cases
  useEffect(() => {
    if (isError && error) {
      if ("status" in error && error.status === 404) {
        // Give some time for potential retry before redirecting
        const timer = setTimeout(() => {
          navigate("/error/404");
        }, 1000);
        return () => clearTimeout(timer);
      } else {
        console.error("Article fetch error:", error);
      }
    }
  }, [isError, error, navigate]);

  useEffect(() => {
    const initialTheme = document.body.className.split("-")[1] || "light";
    const initialBtn = document.querySelector(".theme-btn." + initialTheme);
    if (initialBtn) initialBtn.classList.add("button-active");
  }, []);

  return (
    <>
      <style>{`
        body { font-family: 'Inter', sans-serif; }
        .theme-light { --bg-color: #f8fafc; --text-color: #111827; --meta-color: #6b7280; --border-color: #e5e7eb; --prose-links: #2563eb; }
        .theme-dark { --bg-color: #1f2937; --text-color: #f9fafb; --meta-color: #9ca3af; --border-color: #374151; --prose-links: #60a5fa; }
        .theme-amoled { --bg-color: #000000; --text-color: #e5e7eb; --meta-color: #9ca3af; --border-color: #1f2937; --prose-links: #60a5fa; }
        .theme-sepia { --bg-color: #f1e7d0; --text-color: #433422; --meta-color: #8f7a66; --border-color: #dcd1b8; --prose-links: #8f5d2b; }
        .theme-book { --bg-color: #fdf6e3; --text-color: #3e3221; --meta-color: #795548; --border-color: #e9e0cf; font-family: 'Lora', serif; --prose-links: #8f5d2b;}
        body {
          background-color: var(--bg-color);
          color: var(--text-color);
          transition: background-color 0.3s, color 0.3s;
        }
        .prose { color: var(--text-color); }
        .prose h1, .prose h2, .prose h3 { color: var(--text-color); }
        .prose a { color: var(--prose-links); }
        .prose strong { color: var(--text-color); }
        .prose blockquote { border-left-color: var(--border-color); color: var(--meta-color); }
        .meta-text { color: var(--meta-color); }
        .border-color { border-color: var(--border-color); }
        .button-bg { background-color: var(--bg-color); }
        .button-border { border-color: var(--border-color); }
        .button-text { color: var(--meta-color); }
        .button-active { background-color: var(--text-color) !important; color: var(--bg-color) !important; }
        /* Fix avatar positioning for all screen sizes */
        .user-avatar { position: relative !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; }
        .user-avatar img { position: relative !important; z-index: 1 !important; display: block !important; }
        @media (min-width: 1024px) {
          .user-avatar { display: inline-flex !important; flex-shrink: 0 !important; }
          .user-avatar img { position: static !important; }
        }
      `}</style>

      <main className="container mx-auto px-4 py-6">
        <article className="lg:prose-xl max-w-3xl mx-auto">
          {isLoading && (
            <div className="flex justify-center items-center min-h-64">
              <div className="text-lg meta-text">Loading article...</div>
            </div>
          )}

          {articleData && (
            <>
              <div className="mb-8">
                <h1 className="text-4xl md:text-2xl font-bold mb-4">
                  {articleData.title}
                </h1>
                <div className="flex items-center meta-text">
                  <div className="flex-shrink-0 mr-3 user-avatar w-10 h-10 lg:w-10 lg:h-10">
                    <UserAvatar
                      src={articleData.author?.avatar}
                      displayName={articleData.author?.displayName}
                      className="w-full h-full"
                    />
                  </div>
                  <div>
                    <span>
                      By{" "}
                      <Link
                        to={`/users/${articleData.author?._id}`}
                        className="hover:underline"
                      >
                        {articleData.author?.displayName || "Unknown Author"}
                      </Link>
                    </span>
                    <span className="mx-2">&middot;</span>
                    <span>
                      Published on{" "}
                      {new Date(articleData.createdAt).toLocaleDateString()}
                    </span>
                    <span className="mx-2">&middot;</span>
                    <span>
                      {articleData.viewCount || 0} view
                      {(articleData.viewCount || 0) !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {articleData && (
            <div
              id="content-preview"
              className="prose lg:prose-xl flex-1 min-h-0 break-words whitespace-pre-line"
              style={{
                all: "revert",
              }}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {articleData.content}
              </ReactMarkdown>
            </div>
          )}
        </article>
      </main>

      <div className="fixed bottom-6 right-6 z-50">
        <div className="flex flex-col space-y-1 p-1 rounded-lg button-bg border button-border shadow-lg">
          <button
            onClick={() => setTheme("light")}
            className="theme-btn light w-10 h-10 rounded-md flex items-center justify-center button-text hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Light"
          >
            L
          </button>
          <button
            onClick={() => setTheme("dark")}
            className="theme-btn dark w-10 h-10 rounded-md flex items-center justify-center button-text hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Dark"
          >
            D
          </button>
          <button
            onClick={() => setTheme("amoled")}
            className="theme-btn amoled w-10 h-10 rounded-md flex items-center justify-center button-text hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Amoled"
          >
            A
          </button>
          <button
            onClick={() => setTheme("sepia")}
            className="theme-btn sepia w-10 h-10 rounded-md flex items-center justify-center button-text hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Sepia"
          >
            S
          </button>
          <button
            onClick={() => setTheme("book")}
            className="theme-btn book w-10 h-10 rounded-md flex items-center justify-center button-text hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Book"
          >
            B
          </button>
        </div>
      </div>
    </>
  );
}

export default ArticleView;
