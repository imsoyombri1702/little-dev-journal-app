import { blogPosts } from "../data/blogPosts";

const articlesKey = "little-dev-journal-articles";
const categoriesKey = "little-dev-journal-categories";

function safeParseJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function seedCategories() {
  const names = [...new Set(blogPosts.map((post) => post.category))];
  return names.map((name) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
  }));
}

function seedArticles() {
  return blogPosts.map((post, index) => ({
    id: String(post.id),
    title: post.title,
    description: post.description,
    content: post.content,
    category: post.category,
    image: post.image,
    author: post.author,
    status: index === blogPosts.length - 1 ? "draft" : "published",
    updatedAt: new Date(post.date).toISOString(),
  }));
}

function readCategories() {
  const stored = window.localStorage.getItem(categoriesKey);
  if (!stored) {
    const seeded = seedCategories();
    window.localStorage.setItem(categoriesKey, JSON.stringify(seeded));
    return seeded;
  }
  const parsed = safeParseJson(stored, []);
  return Array.isArray(parsed) ? parsed : [];
}

function readArticles() {
  const stored = window.localStorage.getItem(articlesKey);
  if (!stored) {
    const seeded = seedArticles();
    window.localStorage.setItem(articlesKey, JSON.stringify(seeded));
    return seeded;
  }
  const parsed = safeParseJson(stored, []);
  return Array.isArray(parsed) ? parsed : [];
}

function writeCategories(categories) {
  window.localStorage.setItem(categoriesKey, JSON.stringify(categories));
}

function writeArticles(articles) {
  window.localStorage.setItem(articlesKey, JSON.stringify(articles));
}

export function listCategories() {
  return [...readCategories()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getCategory(id) {
  return readCategories().find((category) => category.id === id) ?? null;
}

export function createCategory(name) {
  const trimmed = name.trim();
  if (!trimmed) return { status: "invalid" };

  const categories = readCategories();
  if (
    categories.some(
      (category) => category.name.toLowerCase() === trimmed.toLowerCase(),
    )
  ) {
    return { status: "duplicate" };
  }

  const category = { id: createId(), name: trimmed };
  writeCategories([...categories, category]);
  return { status: "success", category };
}

export function updateCategory(id, name) {
  const trimmed = name.trim();
  if (!trimmed) return { status: "invalid" };

  const categories = readCategories();
  const current = categories.find((category) => category.id === id);
  if (!current) return { status: "not-found" };

  if (
    categories.some(
      (category) =>
        category.id !== id &&
        category.name.toLowerCase() === trimmed.toLowerCase(),
    )
  ) {
    return { status: "duplicate" };
  }

  writeCategories(
    categories.map((category) =>
      category.id === id ? { ...category, name: trimmed } : category,
    ),
  );

  if (current.name !== trimmed) {
    writeArticles(
      readArticles().map((article) =>
        article.category === current.name
          ? { ...article, category: trimmed }
          : article,
      ),
    );
  }

  return { status: "success" };
}

export function deleteCategory(id) {
  const categories = readCategories();
  if (!categories.some((category) => category.id === id)) {
    return { status: "not-found" };
  }
  writeCategories(categories.filter((category) => category.id !== id));
  return { status: "success" };
}

export function listArticles() {
  return [...readArticles()].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export function getArticle(id) {
  return readArticles().find((article) => article.id === id) ?? null;
}

export function saveArticle(article) {
  const articles = readArticles();
  const now = new Date().toISOString();

  if (!article.id) {
    const created = {
      ...article,
      id: createId(),
      updatedAt: now,
    };
    writeArticles([created, ...articles]);
    return created;
  }

  const updated = { ...article, updatedAt: now };
  writeArticles(
    articles.map((item) => (item.id === article.id ? updated : item)),
  );
  return updated;
}

export function deleteArticle(id) {
  const articles = readArticles();
  if (!articles.some((article) => article.id === id)) {
    return { status: "not-found" };
  }
  writeArticles(articles.filter((article) => article.id !== id));
  return { status: "success" };
}
