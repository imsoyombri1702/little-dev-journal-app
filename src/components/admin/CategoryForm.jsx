import { useState } from "react";
import { toast } from "sonner";
import { createCategory, getCategory, updateCategory } from "../../lib/contentStore";
import { handleClientNavClick } from "../../lib/navigation";

export function CategoryForm({ mode, categoryId, onNavigate }) {
  const existing = mode === "edit" ? getCategory(categoryId) : null;
  const [name, setName] = useState(existing?.name ?? "");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter a category name.");
      return;
    }

    try {
      const result =
        mode === "edit"
          ? updateCategory(existing.id, trimmed)
          : createCategory(trimmed);

      if (result.status === "duplicate") {
        setError("That category already exists.");
        toast.error("That category already exists.");
        return;
      }
      if (result.status === "not-found") {
        toast.error("That category is no longer available.");
        onNavigate("/admin/categories");
        return;
      }

      toast.success(
        mode === "edit" ? "Category updated." : "Category created.",
      );
      onNavigate("/admin/categories");
    } catch (storageError) {
      console.error("Failed to save category:", storageError);
      toast.error("Unable to save this category. Please try again.");
    }
  }

  if (mode === "edit" && !existing) {
    return (
      <section className="account-content">
        <header className="account-page-heading">
          <h1>Category not found</h1>
          <p>This category may have been deleted.</p>
        </header>
        <a
          className="account-button account-submit"
          href="/admin/categories"
          onClick={(event) =>
            handleClientNavClick(event, "/admin/categories", onNavigate)
          }
        >
          Back to categories
        </a>
      </section>
    );
  }

  return (
    <section className="account-content">
      <header className="account-page-heading">
        <h1>{mode === "edit" ? "Edit category" : "Create category"}</h1>
        <p>
          {mode === "edit"
            ? "Change the name used when you file an article."
            : "Add a name writers can choose when they file an article."}
        </p>
      </header>

      <div className="account-paper account-password-paper">
        <form className="account-form" onSubmit={handleSubmit}>
          <div className="account-field">
            <label className="account-label" htmlFor="category-name">
              Category name
            </label>
            <input
              id="category-name"
              className="account-input"
              value={name}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "category-name-error" : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
            />
            {error && (
              <p className="account-field-error" id="category-name-error" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="account-form-actions">
            <a
              className="account-button account-cancel"
              href="/admin/categories"
              onClick={(event) =>
                handleClientNavClick(event, "/admin/categories", onNavigate)
              }
            >
              Cancel
            </a>
            <button className="account-button account-submit" type="submit">
              {mode === "edit" ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
