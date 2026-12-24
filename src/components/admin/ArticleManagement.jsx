import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./ConfirmDialog";
import { deleteArticle, listArticles, listCategories } from "../../lib/contentStore";
import { formatPostDate } from "../../lib/date";
import { handleClientNavClick } from "../../lib/navigation";

export function ArticleManagement({ onNavigate }) {
  const [articles, setArticles] = useState(() => listArticles());
  const [categories] = useState(() => listCategories());
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesQuery =
        !needle || article.title.toLowerCase().includes(needle);
      const matchesStatus = status === "all" || article.status === status;
      const matchesCategory =
        category === "all" || article.category === category;
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [articles, query, status, category]);

  function handleDelete() {
    if (!pendingDelete) return;
    try {
      const result = deleteArticle(pendingDelete.id);
      if (result.status !== "success") {
        toast.error("That article is no longer available.");
      } else {
        setArticles(listArticles());
        toast.success("Article deleted.");
      }
    } catch (error) {
      console.error("Failed to delete article:", error);
      toast.error("Unable to delete that article. Please try again.");
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <section className="account-content">
      <header className="admin-page-header">
        <div className="account-page-heading">
          <h1>Article management</h1>
          <p>Search, filter, and keep drafts and published stories in one list.</p>
        </div>
        <a
          className="account-button account-submit"
          href="/admin/articles/new"
          onClick={(event) =>
            handleClientNavClick(event, "/admin/articles/new", onNavigate)
          }
        >
          <Plus size={18} aria-hidden="true" />
          Create article
        </a>
      </header>

      <div className="account-paper">
        <div className="admin-toolbar">
          <div className="admin-filter admin-search">
            <label className="account-label" htmlFor="article-search">
              Search articles
            </label>
            <div className="admin-search-box">
              <input
                id="article-search"
                className="account-input"
                type="search"
                value={query}
                placeholder="Search by title"
                onChange={(event) => setQuery(event.target.value)}
              />
              <Search size={18} aria-hidden="true" />
            </div>
          </div>

          <div className="admin-filter">
            <label className="account-label" htmlFor="article-status">
              Status
            </label>
            <select
              id="article-status"
              className="account-input"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="admin-filter">
            <label className="account-label" htmlFor="article-category">
              Category
            </label>
            <select
              id="article-category"
              className="account-input"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="admin-result-count" role="status">
          {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        </p>

        {filtered.length === 0 ? (
          <p className="admin-empty">No articles match that search.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <div className="admin-article-cell">
                        {article.image ? (
                          <img
                            className="admin-thumb"
                            src={article.image}
                            alt=""
                          />
                        ) : (
                          <span className="admin-thumb admin-thumb-empty">
                            No image
                          </span>
                        )}
                        <span>
                          <strong>{article.title}</strong>
                          <span className="admin-article-author">
                            {article.author}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td>{article.category}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          article.status === "published"
                            ? "is-published"
                            : "is-draft"
                        }`}
                      >
                        {article.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>{formatPostDate(article.updatedAt)}</td>
                    <td>
                      <div className="admin-row-actions">
                        <a
                          className="account-button account-icon-button"
                          href={`/admin/articles/${article.id}/edit`}
                          aria-label={`Edit ${article.title}`}
                          onClick={(event) =>
                            handleClientNavClick(
                              event,
                              `/admin/articles/${article.id}/edit`,
                              onNavigate,
                            )
                          }
                        >
                          <Pencil size={16} aria-hidden="true" />
                          Edit
                        </a>
                        <button
                          className="account-button account-icon-button account-danger"
                          type="button"
                          aria-label={`Delete ${article.title}`}
                          onClick={() => setPendingDelete(article)}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this article?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” will be removed from the article list.`
            : ""
        }
        confirmLabel="Delete"
        tone="danger"
        onConfirm={handleDelete}
      />
    </section>
  );
}
