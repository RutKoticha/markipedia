import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUpdateArticle, useArticle } from "../hooks/useArticleQueries";
import { useAuth } from "../../auth/hooks/useAuth";
import { Input } from "../../../shared/components/ui/input";
import { Badge } from "../../../shared/components/ui/badge";
import { Button } from "../../../shared/components/ui/button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";

function EditArticle() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, isLoading: isUserLoading, error: userError } = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: article,
    isLoading: isArticleLoading,
    error: articleError,
  } = useArticle(slug || "");
  const updateArticleMutation = useUpdateArticle();

  useEffect(() => {
    if (!isArticleLoading && article) {
      setTitle(article.title || "");
      setContent(article.content || "");
      setTags(article.tags || []);
    }
  }, [isArticleLoading, article]);

  // -------- Centralized Loading Check --------
  if (isArticleLoading || isUserLoading) {
    return (
      <main className="container mx-auto px-4 py-6 h-[calc(100vh-48px)] flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg">Loading...</div>
        </div>
      </main>
    );
  }

  // -------- Article Error States --------
  if (articleError || !article) {
    const errorMessage = articleError
      ? `Error loading article: ${
          (articleError as any)?.response?.status === 404
            ? "Article not found or you do not have permission to edit it"
            : (articleError as any)?.message || "Unknown error"
        }`
      : "Article not found";
    return (
      <main className="container mx-auto px-4 py-6 h-[calc(100vh-48px)] flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600">{errorMessage}</div>
          <div className="mt-2 text-sm text-gray-600">
            Make sure you're logged in and have permission to edit this article.
          </div>
          <Button
            onClick={() => navigate("/dashboard")}
            className="mt-4"
            variant="outline"
          >
            Go to Dashboard
          </Button>
        </div>
      </main>
    );
  }

  // -------- User not Authenticated --------
  if (!user) {
    return (
      <main className="container mx-auto px-4 py-6 h-[calc(100vh-48px)] flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600">
            You must be logged in to edit articles
          </div>
          <Button
            onClick={() => navigate("/login")}
            className="mt-4"
            variant="outline"
          >
            Login
          </Button>
        </div>
      </main>
    );
  }

  // -------- Ownership/Permission Check --------
  if (article.author?._id !== user._id && user.role !== "admin") {
    return (
      <main className="container mx-auto px-4 py-6 h-[calc(100vh-48px)] flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600">
            You don't have permission to edit this article
          </div>
          <Button
            onClick={() => navigate(`/articles/${article.slug}`)}
            className="mt-4"
            variant="outline"
          >
            View Article
          </Button>
        </div>
      </main>
    );
  }

  // -------- Handler Functions --------
  const handleSubmit = async (status: "draft" | "published") => {
    if (!article?._id) {
      toast.error("No article found");
      return;
    }
    if (!title.trim()) {
      toast.error("Please enter a title for your article");
      return;
    }
    if (!content.trim()) {
      toast.error("Please enter some content for your article");
      return;
    }
    setIsSubmitting(true);
    try {
      const updatedArticle = await updateArticleMutation.mutateAsync({
        id: article._id,
        updates: {
          title: title.trim(),
          content: content,
          tags,
          status,
        },
      });
      navigate(`/articles/${updatedArticle.slug}`);
    } catch (error) {
      console.error("Failed to update article:", error);
      toast.error("Failed to update article. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => handleSubmit("draft");
  const handlePublish = () => handleSubmit("published");

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = e.target as HTMLTextAreaElement;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue =
        content.substring(0, start) + "\t" + content.substring(end);
      setContent(newValue);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 1;
      }, 0);
    }
  };

  // -------- Main Editor UI --------
  return (
    <main className="container mx-auto px-4 py-6 h-[calc(100vh-48px)] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Edit Article</h1>
        <div className="flex gap-2">
          <Link
            to={`/articles/${slug}`}
            className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-md border border-gray-300 hover:border-gray-400 transition-colors"
          >
            ← Back to Article
          </Link>
          <Link
            to="/dashboard"
            className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-md border border-gray-300 hover:border-gray-400 transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>
      <div className="mb-6 space-y-4">
        <Input
          type="text"
          placeholder="Article Title..."
          className="text-2xl font-bold"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {/* Tags Section */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="cursor-pointer">
                {tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 text-xs hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
          <Input
            type="text"
            placeholder="Add tags (press Enter)..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            className="max-w-xs"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
        {/* Markdown Editor */}
        <div className="editor-pane h-full flex flex-col">
          <textarea
            id="markdown-editor"
            className="w-full flex-1 min-h-0 p-4 bg-white border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            placeholder="Write your article in Markdown..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            wrap="soft"
            style={{ whiteSpace: "pre-wrap" }}
          ></textarea>
        </div>
        {/* Live Preview */}
        <div className="bg-white p-4 border border-gray-200 rounded-lg overflow-y-auto h-full flex flex-col">
          <div
            id="content-preview"
            className="prose lg:prose-xl flex-1 min-h-0 break-words whitespace-pre-line"
            style={{
              all: "revert",
            }}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>
        </div>
      </div>
      {/* Action Buttons */}
      <div className="mt-6 flex gap-4 justify-end">
        <Button
          variant="outline"
          onClick={handleSaveDraft}
          disabled={isSubmitting || !title.trim() || !content.trim()}
        >
          {isSubmitting ? "Saving..." : "Save as Draft"}
        </Button>
        <Button
          onClick={handlePublish}
          disabled={isSubmitting || !title.trim() || !content.trim()}
        >
          {isSubmitting ? "Publishing..." : "Update & Publish"}
        </Button>
      </div>
    </main>
  );
}

export default EditArticle;
