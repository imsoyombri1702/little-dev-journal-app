import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import "./styles/layout.css";
import "./styles/auth.css";
import "./styles/blog.css";
import "./styles/account.css";
import "./styles/admin.css";
import "./styles/responsive.css";
import { Footer } from "./components/layout/Footer";
import { NavBar } from "./components/layout/NavBar";
import { getCurrentAccount, logoutAccount } from "./lib/auth";
import { handleClientNavClick, normalizePathname } from "./lib/navigation";
import AccountPage from "./pages/AccountPage";
import AdminPanelPage from "./pages/AdminPanelPage";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import PostPage from "./pages/PostPage";

function resolveAdminView(pathname) {
  if (pathname === "/admin" || pathname === "/admin/articles") {
    return { name: "articles", section: "articles" };
  }
  if (pathname === "/admin/articles/new") {
    return { name: "article-form", section: "articles", mode: "create" };
  }

  const articleEdit = pathname.match(/^\/admin\/articles\/([^/]+)\/edit$/);
  if (articleEdit) {
    return {
      name: "article-form",
      section: "articles",
      mode: "edit",
      id: decodeURIComponent(articleEdit[1]),
    };
  }

  if (pathname === "/admin/categories") {
    return { name: "categories", section: "categories" };
  }
  if (pathname === "/admin/categories/new") {
    return { name: "category-form", section: "categories", mode: "create" };
  }

  const categoryEdit = pathname.match(/^\/admin\/categories\/([^/]+)\/edit$/);
  if (categoryEdit) {
    return {
      name: "category-form",
      section: "categories",
      mode: "edit",
      id: decodeURIComponent(categoryEdit[1]),
    };
  }

  if (pathname === "/admin/notifications") {
    return { name: "notifications", section: "notifications" };
  }

  return null;
}

function readSafeAccount() {
  try {
    return getCurrentAccount();
  } catch (error) {
    console.error("Failed to read current account:", error);
    return null;
  }
}

function AuthRequiredPage({ onNavigate }) {
  return (
    <main className="not-found-page">
      <p className="post-eyebrow">Members</p>
      <h1>Log in to continue</h1>
      <p>
        Please log in to view your profile, password settings, or admin panel.
      </p>
      <a
        className="button button-dark"
        href="/login"
        onClick={(event) => handleClientNavClick(event, "/login", onNavigate)}
      >
        Go to Log in
      </a>
    </main>
  );
}

function App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname),
  );
  const [currentAccount, setCurrentAccount] = useState(() => readSafeAccount());

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizePathname(window.location.pathname));
      setCurrentAccount(readSafeAccount());
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(to, { replace = false } = {}) {
    const nextPathname = normalizePathname(to);
    if (nextPathname === pathname) return;

    if (replace) {
      window.history.replaceState(null, "", nextPathname);
    } else {
      window.history.pushState(null, "", nextPathname);
    }
    setPathname(nextPathname);
  }

  function refreshAccount() {
    setCurrentAccount(readSafeAccount());
  }

  function handleLogout() {
    logoutAccount();
    setCurrentAccount(null);
    toast.success("Logged out.");
    navigate("/", { replace: true });
  }

  const postMatch = pathname.match(/^\/post\/([^/]+)$/);
  const isHomePage = pathname === "/";
  const authMode = {
    "/signup": "signup",
    "/signup/success": "success",
    "/login": "login",
  }[pathname];
  const accountSection = {
    "/profile": "profile",
    "/reset-password": "password",
  }[pathname];
  const adminView = resolveAdminView(pathname);
  const isAuthFormPage = authMode === "login" || authMode === "signup";

  return (
    <div className={`page${isAuthFormPage ? " page-auth" : ""}`}>
      <NavBar
        account={currentAccount}
        onAccountUpdated={refreshAccount}
        onLogout={handleLogout}
        onNavigate={navigate}
      />
      {isHomePage ? (
        <HomePage />
      ) : postMatch ? (
        <PostPage postId={postMatch[1]} />
      ) : authMode ? (
        <AuthPage mode={authMode} onNavigate={navigate} />
      ) : accountSection ? (
        currentAccount ? (
          <AccountPage
            section={accountSection}
            account={currentAccount}
            onAccountUpdated={refreshAccount}
            onNavigate={navigate}
          />
        ) : (
          <AuthRequiredPage onNavigate={navigate} />
        )
      ) : adminView ? (
        currentAccount ? (
          <AdminPanelPage
            view={adminView}
            account={currentAccount}
            onAccountUpdated={refreshAccount}
            onNavigate={navigate}
          />
        ) : (
          <AuthRequiredPage onNavigate={navigate} />
        )
      ) : (
        <NotFoundPage />
      )}
      {!isAuthFormPage && <Footer />}
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}

export default App;
