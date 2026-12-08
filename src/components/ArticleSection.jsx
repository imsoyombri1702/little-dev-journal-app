import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import BlogCard from "./BlogCard";
import { blogPosts } from "../data/blogPosts";

const categories = ["Highlight", "Cat", "Inspiration", "General"];

function ArticleSection() {
  const [selectedCategory, setSelectedCategory] = useState("Highlight");
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = blogPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === "Highlight" || post.category === selectedCategory;
    const searchableText = [
      post.title,
      post.description,
      post.category,
      post.author,
    ]
      .join(" ")
      .toLowerCase();

    return matchesCategory && searchableText.includes(normalizedQuery);
  });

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
              aria-pressed={category === selectedCategory}
              onClick={() => setSelectedCategory(category)}
              key={category}
            >
              {category}
            </button>
          ))}
        </nav>

        <label className="article-search">
          <span className="visually-hidden">Search articles</span>
          <input
            type="search"
            placeholder="Search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <Search className="article-search-icon" aria-hidden="true" />
        </label>

        <div className="article-mobile-category">
          <label htmlFor="article-category">Category</label>
          <div className="article-select">
            <select
              id="article-category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown className="article-select-icon" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="article-grid mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <BlogCard
              key={post.id}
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
