import { useEffect, useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { Copy, Heart, X } from "lucide-react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import NotFoundPage from "./NotFoundPage";

const apiUrl = "https://blog-post-project-api.vercel.app/posts";

function formatDate(date) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
}

function PostPage({ postId }) {
  const [requestState, setRequestState] = useState({
    status: "loading",
    post: null,
    error: "",
  });
  const [retryCount, setRetryCount] = useState(0);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPost() {
      setRequestState({ status: "loading", post: null, error: "" });

      try {
        const { data } = await axios.get(
          `${apiUrl}/${encodeURIComponent(postId)}`,
          { signal: controller.signal },
        );

        if (controller.signal.aborted) {
          return;
        }

        if (!data || data.id == null || typeof data.content !== "string") {
          throw new Error("The post API returned an invalid response.");
        }

        setRequestState({ status: "success", post: data, error: "" });
      } catch (requestError) {
        if (axios.isCancel(requestError) || controller.signal.aborted) {
          return;
        }

        if (requestError.response?.status === 404) {
          setRequestState({ status: "not-found", post: null, error: "" });
          return;
        }

        console.error("Failed to load article:", requestError);
        setRequestState({
          status: "error",
          post: null,
          error: "Unable to load this article. Please try again.",
        });
      }
    }

    fetchPost();

    return () => controller.abort();
  }, [postId, retryCount]);

  if (requestState.status === "loading") {
    return (
      <main className="post-state" role="status">
        Loading article...
      </main>
    );
  }

  if (requestState.status === "not-found") {
    return <NotFoundPage />;
  }

  if (requestState.status === "error") {
    return (
      <main className="post-state" role="alert">
        <p>{requestState.error}</p>
        <button
          className="button button-dark"
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try again
        </button>
      </main>
    );
  }

  const post = requestState.post;
  const formattedDate = formatDate(post.date);

  function promptLogin() {
    setIsLoginDialogOpen(true);
  }

  async function copyArticleLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyFeedback("Link copied.");
    } catch (copyError) {
      console.error("Failed to copy article link:", copyError);
      setCopyFeedback("Unable to copy link.");
    }
  }

  function handleCommentSubmit(event) {
    event.preventDefault();
    promptLogin();
  }

  const encodedPageUrl = encodeURIComponent(window.location.href);
  const shareLinks = [
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedPageUrl}`,
      text: "f",
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedPageUrl}`,
      text: "in",
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedPageUrl}`,
      text: "X",
    },
  ];

  return (
    <main className="post-page">
      <article className="post-article">
        <img className="post-cover" src={post.image} alt={post.title} />

        <div className="post-content-layout">
          <div className="post-main-column">
            <div className="post-heading">
              <div className="post-byline">
                <span className="blog-card-category">{post.category}</span>
                {formattedDate && (
                  <time dateTime={post.date}>{formattedDate}</time>
                )}
              </div>
              <h1 className="post-title">{post.title}</h1>
              <p className="post-description">{post.description}</p>
            </div>

            <div className="markdown">
              <ReactMarkdown>{post.content}</ReactMarkdown>
            </div>

            <section
              className="post-engagement"
              aria-label="Article reactions"
            >
              <div className="post-actions">
                <button
                  className="post-action-button"
                  type="button"
                  onClick={promptLogin}
                  aria-label={`Like this article. ${post.likes ?? 0} likes`}
                >
                  <Heart aria-hidden="true" />
                  <span>{post.likes ?? 0}</span>
                </button>
                <div className="post-share-actions">
                  <button
                    className="post-share-copy"
                    type="button"
                    onClick={copyArticleLink}
                  >
                    <Copy aria-hidden="true" />
                    <span>Copy</span>
                  </button>
                  <div
                    className="post-share-links"
                    role="group"
                    aria-label="Share article"
                  >
                    {shareLinks.map((link) => (
                      <a
                        className="post-share-link"
                        href={link.href}
                        key={link.label}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Share on ${link.label}`}
                      >
                        {link.text}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {copyFeedback && (
                <p className="post-copy-feedback" role="status">
                  {copyFeedback}
                </p>
              )}

              <div className="post-comments">
                <h2>Comment</h2>
                <form
                  className="post-comment-form"
                  onSubmit={handleCommentSubmit}
                >
                  <textarea
                    className="post-comment-field"
                    aria-label="Your comment"
                    placeholder="What are your thoughts?"
                    rows={3}
                    readOnly
                    onClick={promptLogin}
                  />
                  <button
                    className="post-comment-submit"
                    type="submit"
                  >
                    Send
                  </button>
                </form>
              </div>
            </section>
          </div>

          <aside className="post-author-card" aria-label="About the author">
            <div className="post-author-card-heading">
              <img
                className="blog-card-avatar"
                src="https://res.cloudinary.com/dcbpjtd1r/image/upload/v1728449784/my-blog-post/xgfy0xnvyemkklcqodkg.jpg"
                alt=""
              />
              <div>
                <span className="post-author-label">Author</span>
                <span className="post-author-name">{post.author}</span>
              </div>
            </div>
            <p>
              I am a pet enthusiast and freelance writer who specializes in
              animal behavior and care. With a deep love for cats, I enjoy
              sharing insights on feline companionship and wellness.
            </p>
            <p>
              When I&apos;m not writing, I spend time volunteering at my local
              animal shelter, helping cats find loving homes.
            </p>
          </aside>
        </div>
      </article>

      <AlertDialog.Root
        open={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
      >
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="login-dialog-backdrop" />
          <AlertDialog.Viewport className="login-dialog-viewport">
            <AlertDialog.Popup className="login-dialog">
              <AlertDialog.Close
                className="login-dialog-close"
                aria-label="Close dialog"
              >
                <X aria-hidden="true" />
              </AlertDialog.Close>
              <AlertDialog.Title className="login-dialog-title">
                Log in to continue
              </AlertDialog.Title>
              <AlertDialog.Description className="login-dialog-description">
                Please log in before liking or commenting on this article.
              </AlertDialog.Description>
              <AlertDialog.Close className="button button-dark login-dialog-confirm">
                Got it
              </AlertDialog.Close>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </main>
  );
}

export default PostPage;
