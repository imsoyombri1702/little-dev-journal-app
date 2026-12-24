import { useEffect, useRef, useState } from "react";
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
const postsApiUrl = "https://blog-post-project-api.vercel.app/posts";
const postsPerPage = 6;

function dedupePosts(posts) {
  const seenPosts = new Set();

  return posts.filter((post) => {
    const postKey = `${post.category.trim()}:${post.title.trim()}`
      .toLocaleLowerCase();

    if (seenPosts.has(postKey)) {
      return false;
    }

    seenPosts.add(postKey);
    return true;
  });
}

function hasMorePosts(data, currentPage, fetchedCount, totalLoadedCount) {
  if (fetchedCount === 0) {
    return false;
  }

  if (typeof data.nextPage === "number") {
    return data.nextPage > currentPage;
  }

  if (data.nextPage === null) {
    return false;
  }

  if (
    typeof data.currentPage === "number" &&
    typeof data.totalPages === "number"
  ) {
    return data.currentPage < data.totalPages;
  }

  if (typeof data.totalPosts === "number") {
    return totalLoadedCount < data.totalPosts;
  }

  return fetchedCount >= postsPerPage;
}

function buildPostsParams(selectedCategory, searchQuery, page) {
  const params = { page, limit: postsPerPage };
  const keyword = searchQuery.trim();

  if (selectedCategory !== "Highlight") {
    params.category = selectedCategory;
  }

  if (keyword) {
    params.keyword = keyword;
  }

  return params;
}

function ArticleSection() {
  const [selectedCategory, setSelectedCategory] = useState("Highlight");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [result, setResult] = useState({
    requestKey: null,
    posts: [],
    page: 1,
    hasMore: false,
    error: "",
    loadMoreError: "",
  });
  const [suggestionResult, setSuggestionResult] = useState({
    requestKey: null,
    posts: [],
    error: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [loadingMoreKey, setLoadingMoreKey] = useState(null);
  const loadMoreControllerRef = useRef(null);
  const searchRef = useRef(null);
  const requestKey = JSON.stringify([selectedCategory, appliedSearchQuery]);
  const suggestionKeyword = searchInput.trim();
  const suggestionKey = JSON.stringify([selectedCategory, suggestionKeyword]);

  useEffect(() => {
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = null;

    const controller = new AbortController();
    const params = buildPostsParams(selectedCategory, appliedSearchQuery, 1);

    async function fetchPosts() {
      setIsLoading(true);

      try {
        const { data } = await axios.get(postsApiUrl, {
          params,
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(data.posts)) {
          throw new Error("The posts API returned an invalid response.");
        }

        const uniquePosts = dedupePosts(data.posts);

        setResult({
          requestKey,
          posts: uniquePosts,
          page: 1,
          hasMore: hasMorePosts(
            data,
            1,
            data.posts.length,
            uniquePosts.length,
          ),
          error: "",
          loadMoreError: "",
        });
      } catch (requestError) {
        if (axios.isCancel(requestError) || controller.signal.aborted) {
          return;
        }

        console.error("Failed to load articles:", requestError);
        setResult({
          requestKey,
          posts: [],
          page: 1,
          hasMore: false,
          error: "Unable to load articles. Please try again.",
          loadMoreError: "",
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchPosts();

    return () => {
      controller.abort();
      loadMoreControllerRef.current?.abort();
      loadMoreControllerRef.current = null;
    };
  }, [selectedCategory, appliedSearchQuery, requestKey]);

  useEffect(() => {
    if (!isDropdownOpen || !suggestionKeyword) {
      return;
    }

    const controller = new AbortController();
    const params = buildPostsParams(selectedCategory, suggestionKeyword, 1);

    const timerId = setTimeout(async () => {
      setIsLoadingSuggestions(true);

      try {
        const { data } = await axios.get(postsApiUrl, {
          params,
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(data.posts)) {
          throw new Error("The posts API returned an invalid response.");
        }

        setSuggestionResult({
          requestKey: suggestionKey,
          posts: dedupePosts(data.posts),
          error: "",
        });
      } catch (requestError) {
        if (axios.isCancel(requestError) || controller.signal.aborted) {
          return;
        }

        console.error("Failed to load search suggestions:", requestError);
        setSuggestionResult({
          requestKey: suggestionKey,
          posts: [],
          error: "Search is unavailable. Please try again.",
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingSuggestions(false);
        }
      }
    }, 200);

    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [selectedCategory, suggestionKeyword, suggestionKey, isDropdownOpen]);

  useEffect(() => {
    if (!isDropdownOpen) {
      return;
    }

    function handlePointerDown(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isDropdownOpen]);

  const showLoading = isLoading || result.requestKey !== requestKey;
  const isLoadingMore = loadingMoreKey === requestKey;
  const posts = showLoading ? [] : result.posts;
  const error = showLoading ? "" : result.error;
  const loadMoreError = showLoading ? "" : result.loadMoreError;
  const hasMore = !showLoading && !error && result.hasMore;

  const showSuggestionLoading =
    isLoadingSuggestions || suggestionResult.requestKey !== suggestionKey;
  const suggestions = showSuggestionLoading ? [] : suggestionResult.posts;
  const suggestionError = showSuggestionLoading ? "" : suggestionResult.error;

  function handleSearchInputChange(event) {
    const nextValue = event.target.value;
    setSearchInput(nextValue);
    setIsDropdownOpen(Boolean(nextValue.trim()));
  }

  function handleSearchKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      setAppliedSearchQuery(searchInput.trim());
      setIsDropdownOpen(false);
    } else if (event.key === "Escape") {
      setIsDropdownOpen(false);
    }
  }

  function handleSelectSuggestion(post) {
    setSearchInput(post.title);
    setAppliedSearchQuery(post.title);
    setIsDropdownOpen(false);
  }

  async function handleViewMore() {
    if (showLoading || isLoadingMore || !hasMore) {
      return;
    }

    const nextPage = result.page + 1;
    const controller = new AbortController();
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = controller;
    setLoadingMoreKey(requestKey);

    try {
      const { data } = await axios.get(postsApiUrl, {
        params: buildPostsParams(selectedCategory, appliedSearchQuery, nextPage),
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      if (!Array.isArray(data.posts)) {
        throw new Error("The posts API returned an invalid response.");
      }

      setResult((current) => {
        if (current.requestKey !== requestKey) {
          return current;
        }

        const mergedPosts = dedupePosts([...current.posts, ...data.posts]);

        return {
          ...current,
          posts: mergedPosts,
          page: nextPage,
          hasMore: hasMorePosts(
            data,
            nextPage,
            data.posts.length,
            mergedPosts.length,
          ),
          loadMoreError: "",
        };
      });
    } catch (requestError) {
      if (axios.isCancel(requestError) || controller.signal.aborted) {
        return;
      }

      console.error("Failed to load more articles:", requestError);
      setResult((current) => {
        if (current.requestKey !== requestKey) {
          return current;
        }

        return {
          ...current,
          loadMoreError: "Unable to load more articles. Please try again.",
        };
      });
    } finally {
      if (loadMoreControllerRef.current === controller) {
        loadMoreControllerRef.current = null;
      }
      if (!controller.signal.aborted) {
        setLoadingMoreKey((current) => (current === requestKey ? null : current));
      }
    }
  }

  return (
    <section className="article-section">
      <h2 className="article-section-title" id="article-section-title">
        Latest articles
      </h2>

      <div className="article-filter-bar">
        <nav className="article-categories">
          {categories.map((category) => (
            <button
              className={
                category === selectedCategory
                  ? "article-category article-category-active"
                  : "article-category"
              }
              type="button"
              disabled={category === selectedCategory}
              onClick={() => setSelectedCategory(category)}
              key={category}
            >
              {category}
            </button>
          ))}
        </nav>

        <div className="article-search" ref={searchRef}>
          <input
            id="article-search-input"
            type="search"
            placeholder="Search"
            value={searchInput}
            onChange={handleSearchInputChange}
            onFocus={() => {
              if (suggestionKeyword) {
                setIsDropdownOpen(true);
              }
            }}
            onKeyDown={handleSearchKeyDown}
          />
          <Search className="article-search-icon" />
          {isDropdownOpen && suggestionKeyword && (
            <div
              className="article-search-results"
              id="article-search-results"
            >
              {showSuggestionLoading ? (
                <p className="article-search-message">
                  Searching...
                </p>
              ) : suggestionError ? (
                <p className="article-search-message">
                  {suggestionError}
                </p>
              ) : suggestions.length > 0 ? (
                suggestions.map((post) => (
                  <button
                    type="button"
                    className="article-search-result"
                    onClick={() => handleSelectSuggestion(post)}
                    key={post.id}
                  >
                    {post.title}
                  </button>
                ))
              ) : (
                <p className="article-search-message">
                  No matching articles.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="article-mobile-category">
          <Select
            value={selectedCategory}
            onValueChange={setSelectedCategory}
          >
            <SelectTrigger>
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
          <p className="article-empty-state">
            Loading...
          </p>
        ) : error ? (
          <p className="article-empty-state">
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
          <p className="article-empty-state">
            No articles found.
          </p>
        )}
      </div>

      {loadMoreError && (
        <p className="article-load-more-error">{loadMoreError}</p>
      )}

      {hasMore && (
        <button
          type="button"
          className="button button-outline article-view-more"
          disabled={isLoadingMore}
          onClick={handleViewMore}
        >
          {isLoadingMore ? "Loading..." : "View More"}
        </button>
      )}
    </section>
  );
}


export default ArticleSection;
