import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { getArticle, listCategories, saveArticle } from "../../lib/contentStore";
import { handleClientNavClick } from "../../lib/navigation";

const maxImageBytes = 1024 * 1024;

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Unable to read that image."));
    };
    reader.onerror = () => reject(new Error("Unable to read that image."));
    reader.readAsDataURL(file);
  });
}

export function ArticleForm({ mode, articleId, account, onNavigate }) {
  const existing = mode === "edit" ? getArticle(articleId) : null;
  const [categories] = useState(() => listCategories());
  const [values, setValues] = useState(() => ({
    title: existing?.title ?? "",
    description: existing?.description ?? "",
    content: existing?.content ?? "",
    category: existing?.category ?? categories[0]?.name ?? "",
    image: existing?.image ?? "",
  }));
  const [errors, setErrors] = useState({});

  function updateField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }
    if (file.size > maxImageBytes) {
      toast.error("The image must be 1 MB or smaller.");
      return;
    }

    try {
      const image = await readImageFile(file);
      updateField("image", image);
    } catch (error) {
      console.error("Failed to read thumbnail:", error);
      toast.error("Unable to read that image.");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const intent =
      event.nativeEvent.submitter?.value === "published" ? "published" : "draft";

    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = "Enter a title.";
    if (!values.category) nextErrors.category = "Choose a category.";
    if (intent === "published") {
      if (!values.description.trim()) {
        nextErrors.description = "Add a short description before publishing.";
      }
      if (!values.content.trim()) {
        nextErrors.content = "Add the article content before publishing.";
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      event.currentTarget.querySelector(".account-input-invalid")?.focus();
      return;
    }

    try {
      saveArticle({
        id: existing?.id,
        title: values.title.trim(),
        description: values.description.trim(),
        content: values.content.trim(),
        category: values.category,
        image: values.image,
        author: existing?.author || account.fullName,
        status: intent,
      });
      toast.success(
        intent === "published" ? "Article published." : "Draft saved.",
      );
      onNavigate("/admin/articles");
    } catch (error) {
      console.error("Failed to save article:", error);
      toast.error("Unable to save this article. Please try again.");
    }
  }

  if (mode === "edit" && !existing) {
    return (
      <section className="account-content">
        <header className="account-page-heading">
          <h1>Article not found</h1>
          <p>This article may have been deleted.</p>
        </header>
        <a
          className="account-button account-submit"
          href="/admin/articles"
          onClick={(event) =>
            handleClientNavClick(event, "/admin/articles", onNavigate)
          }
        >
          Back to articles
        </a>
      </section>
    );
  }

  return (
    <section className="account-content">
      <header className="account-page-heading">
        <h1>{mode === "edit" ? "Edit article" : "Create article"}</h1>
        <p>
          {mode === "edit"
            ? "Update the story, then save it as a draft or publish it."
            : "Write a new story, then save it as a draft or publish it."}
        </p>
      </header>

      <div className="account-paper">
        <form className="account-form" onSubmit={handleSubmit}>
          <div className="account-field">
            <label className="account-label" htmlFor="article-title">
              Title
            </label>
            <input
              id="article-title"
              className={`account-input${errors.title ? " account-input-invalid" : ""}`}
              value={values.title}
              onChange={(event) => updateField("title", event.target.value)}
            />
            {errors.title && (
              <p className="account-field-error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="account-field">
            <label className="account-label" htmlFor="article-category-field">
              Category
            </label>
            <select
              id="article-category-field"
              className={`account-input${errors.category ? " account-input-invalid" : ""}`}
              value={values.category}
              onChange={(event) => updateField("category", event.target.value)}
            >
              {categories.length === 0 && (
                <option value="">No categories yet</option>
              )}
              {values.category &&
                !categories.some((item) => item.name === values.category) && (
                  <option value={values.category}>{values.category}</option>
                )}
              {categories.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="account-field-error">
                {errors.category}
              </p>
            )}
          </div>

          <div className="account-field">
            <span className="account-label">Thumbnail</span>
            <div className="admin-thumb-editor">
              {values.image ? (
                <img className="admin-thumb-preview" src={values.image} alt="" />
              ) : (
                <span className="admin-thumb-preview admin-thumb-empty">
                  No thumbnail
                </span>
              )}
              <div className="account-photo-controls">
                <input
                  hidden
                  id="article-thumbnail"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <div className="account-photo-actions">
                  <label
                    className="account-button account-upload-button"
                    htmlFor="article-thumbnail"
                  >
                    <ImagePlus size={17} />
                    {values.image ? "Change thumbnail" : "Upload thumbnail"}
                  </label>
                  {values.image && (
                    <button
                      className="account-text-button"
                      type="button"
                      onClick={() => updateField("image", "")}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <p className="account-help">PNG, JPG, or another image up to 1 MB.</p>
              </div>
            </div>
          </div>

          <div className="account-field">
            <label className="account-label" htmlFor="article-description">
              Description
            </label>
            <textarea
              id="article-description"
              className={`account-input account-textarea account-textarea-short${errors.description ? " account-input-invalid" : ""}`}
              value={values.description}
              onChange={(event) => updateField("description", event.target.value)}
            />
            {errors.description && (
              <p className="account-field-error">
                {errors.description}
              </p>
            )}
          </div>

          <div className="account-field">
            <label className="account-label" htmlFor="article-content">
              Content
            </label>
            <textarea
              id="article-content"
              className={`account-input account-textarea${errors.content ? " account-input-invalid" : ""}`}
              value={values.content}
              onChange={(event) => updateField("content", event.target.value)}
            />
            {errors.content && (
              <p className="account-field-error">
                {errors.content}
              </p>
            )}
          </div>

          <div className="account-form-actions">
            <a
              className="account-button account-cancel"
              href="/admin/articles"
              onClick={(event) =>
                handleClientNavClick(event, "/admin/articles", onNavigate)
              }
            >
              Cancel
            </a>
            <button
              className="account-button account-cancel"
              type="submit"
              value="draft"
            >
              Save as draft
            </button>
            <button
              className="account-button account-submit"
              type="submit"
              value="published"
            >
              Save and publish
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
