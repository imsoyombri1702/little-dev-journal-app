import { useEffect, useState } from "react";
import axios from "axios";
import { Search } from "lucide-react";
import BlogCard from "./BlogCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const categories = ["Highlight", "Cat", "Inspiration", "General"];

function ArticleSection() {
  const [selectedCategory, setSelectedCategory] = useState("Highlight");
  const [searchQuery, setSearchQuery] = useState("");
  const [result, setResult] = useState({
    requestKey: null,
    posts: [],
    error: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const requestKey = JSON.stringify([selectedCategory, searchQuery]);

  useEffect(() => {
    const controller = new AbortController();
    const params = { page: 1 };
    const keyword = searchQuery.trim();

    if (selectedCategory !== "Highlight") {
      params.category = selectedCategory;
    }

    if (keyword) {
      params.keyword = keyword;
    }

    async function fetchPosts() {
      setIsLoading(true);

      try {
        const { data } = await axios.get(
          "https://blog-post-project-api.vercel.app/posts",
          {
            params,
            signal: controller.signal,
          },
        );

        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(data.posts)) {
          throw new Error("The posts API returned an invalid response.");
        }

        const seenPosts = new Set();
        const uniquePosts = data.posts.filter((post) => {
          const postKey = `${post.category.trim()}:${post.title.trim()}`
            .toLocaleLowerCase();

            
          if (seenPosts.has(postKey)) {
            return false;
          }

          seenPosts.add(postKey);
          return true;
        });

        setResult({ requestKey, posts: uniquePosts, error: "" });
      } catch (requestError) {
        if (axios.isCancel(requestError) || controller.signal.aborted) {
          return;
        }

        console.error("Failed to load articles:", requestError);
        setResult({
          requestKey,
          posts: [],
          error: "Unable to load articles. Please try again.",
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchPosts();

    return () => controller.abort();
  }, [selectedCategory, searchQuery, requestKey]);

  const showLoading = isLoading || result.requestKey !== requestKey;
  const posts = showLoading ? [] : result.posts;
  const error = showLoading ? "" : result.error;
  const keyword = searchQuery.trim();

  return (
    <section className="article-section" aria-labelledby="article-section-title">
      <h2 className="article-section-title" id="article-section-title">
        Latest articles
      </h2>

      <div className="article-filter-bar">
        <nav className="article-categories" aria-label="Article categories">
          {categories.map((category) => (
            <button
              className={
                category === selectedCategory
                  ? "article-category article-category-active"
                  : "article-category"
              }
              type="button"
              disabled={category === selectedCategory}
              aria-pressed={category === selectedCategory}
              onClick={() => setSelectedCategory(category)}
              key={category}
            >
              {category}
            </button>
          ))}
        </nav>

        <div className="article-search">
          <label className="visually-hidden" htmlFor="article-search-input">
            Search articles
          </label>
          <input
            id="article-search-input"
            type="search"
            placeholder="Search"
            value={searchQuery}
            aria-autocomplete="list"
            aria-expanded={Boolean(keyword)}
            aria-controls={keyword ? "article-search-results" : undefined}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <Search className="article-search-icon" aria-hidden="true" />
          {keyword && (
            <div
              className="article-search-results"
              id="article-search-results"
              role="region"
              aria-label="Search results"
            >
              {showLoading ? (
                <p className="article-search-message" role="status">
                  Searching...
                </p>
              ) : error ? (
                <p className="article-search-message" role="alert">
                  Search is unavailable. Please try again.
                </p>
              ) : posts.length > 0 ? (
                posts.map((post) => (
                  <a
                    className="article-search-result"
                    href={`/post/${encodeURIComponent(post.id)}`}
                    key={post.id}
                  >
                    {post.title}
                  </a>
                ))
              ) : (
                <p className="article-search-message" role="status">
                  No matching articles.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="article-mobile-category">
          <span className="visually-hidden">Category</span>
          <Select
            value={selectedCategory}
            onValueChange={setSelectedCategory}
          >
            <SelectTrigger aria-label="Select article category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="article-grid mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
        {showLoading ? (
          <p className="article-empty-state" role="status">
            Loading...
          </p>
        ) : error ? (
          <p className="article-empty-state" role="alert">
            {error}
          </p>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <BlogCard
              key={post.id}
              id={post.id}
              image={post.image}
              category={post.category}
              title={post.title}
              description={post.description}
              author={post.author}
              date={post.date}
            />
          ))
        ) : (
          <p className="article-empty-state" role="status">
            No articles found.
          </p>
        )}
      </div>
    </section>
  );
}

export default ArticleSection;
