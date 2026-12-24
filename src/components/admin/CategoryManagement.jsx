import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./ConfirmDialog";
import { deleteCategory, listCategories } from "../../lib/contentStore";
import { handleClientNavClick } from "../../lib/navigation";

export function CategoryManagement({ onNavigate }) {
  const [categories, setCategories] = useState(() => listCategories());
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return categories;
    return categories.filter((category) =>
      category.name.toLowerCase().includes(needle),
    );
  }, [categories, query]);

  function handleDelete() {
    if (!pendingDelete) return;
    try {
      const result = deleteCategory(pendingDelete.id);
      if (result.status !== "success") {
        toast.error("That category is no longer available.");
      } else {
        setCategories(listCategories());
        toast.success("Category deleted.");
      }
    } catch (error) {
      console.error("Failed to delete category:", error);
      toast.error("Unable to delete that category. Please try again.");
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <section className="account-content">
      <header className="admin-page-header">
        <div className="account-page-heading">
          <h1>Category management</h1>
          <p>Find a category, then edit its name or remove it.</p>
        </div>
        <a
          className="account-button account-submit"
          href="/admin/categories/new"
          onClick={(event) =>
            handleClientNavClick(event, "/admin/categories/new", onNavigate)
          }
        >
          <Plus size={18} aria-hidden="true" />
          Create category
        </a>
      </header>

      <div className="account-paper">
        <div className="admin-filter admin-search">
          <label className="account-label" htmlFor="category-search">
            Search categories
          </label>
          <div className="admin-search-box">
            <input
              id="category-search"
              className="account-input"
              type="search"
              value={query}
              placeholder="Search by name"
              onChange={(event) => setQuery(event.target.value)}
            />
            <Search size={18} aria-hidden="true" />
          </div>
        </div>

        <p className="admin-result-count" role="status">
          {filtered.length} {filtered.length === 1 ? "category" : "categories"}
        </p>

        {filtered.length === 0 ? (
          <p className="admin-empty">No categories match that search.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <strong>{category.name}</strong>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <a
                          className="account-button account-icon-button"
                          href={`/admin/categories/${category.id}/edit`}
                          aria-label={`Edit ${category.name}`}
                          onClick={(event) =>
                            handleClientNavClick(
                              event,
                              `/admin/categories/${category.id}/edit`,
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
                          aria-label={`Delete ${category.name}`}
                          onClick={() => setPendingDelete(category)}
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
        title="Delete this category?"
        description={
          pendingDelete
            ? `“${pendingDelete.name}” will be removed. Articles that already use it keep their current label.`
            : ""
        }
        confirmLabel="Delete"
        tone="danger"
        onConfirm={handleDelete}
      />
    </section>
  );
}
