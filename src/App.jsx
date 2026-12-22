import "./App.css";
import { NavBar } from "./components/NavBar";
import { HeroSection } from "./components/HeroSection";
import { Footer } from "./components/Footer";
import ArticleSection from "./components/ArticleSection";
import NotFoundPage from "./components/NotFoundPage";
import PostPage from "./components/PostPage";
import { Toaster } from "sonner";

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const postMatch = pathname.match(/^\/post\/([^/]+)$/);
  const isHomePage = pathname === "/";

  return (
    <div className="page">
      <NavBar />
      {isHomePage ? (
        <>
          <HeroSection />
          <ArticleSection />
        </>
      ) : postMatch ? (
        <PostPage postId={postMatch[1]} />
      ) : (
        <NotFoundPage />
      )}
      <Footer />
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}

export default App;
