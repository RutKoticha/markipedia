import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FeaturedArticles from "../../article/components/FeaturedArticles";

function Index() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <main className="mt-16 text-center">
      <h1 className="text-5xl md:text-6xl font-bold mb-4">
        The Encyclopedia,
        <br />
        Written in Markdown.
      </h1>
      <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
        A collaborative, open-source knowledge base built for clarity and
        simplicity.
      </p>
      <div className="max-w-xl mx-auto">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for an article..."
            className="w-full p-4 pr-10 text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-5 h-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </form>
      </div>

      <FeaturedArticles />
    </main>
  );
}

export default Index;
