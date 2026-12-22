
function BlogCard({ id, image, category, title, description, author, date }) {
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
  const postUrl = `/post/${encodeURIComponent(id)}`;

  return (
    <article className="blog-card">
      <a href={postUrl} className="blog-card-image" aria-label={`Read ${title}`}>
        <img className="blog-card-photo" src={image} alt={title} />
      </a>
      <div className="blog-card-content">
        <span className="blog-card-category">{category}</span>
        <a href={postUrl}>
          <h2 className="blog-card-title">{title}</h2>
        </a>
        <p className="blog-card-description">{description}</p>
        <div className="blog-card-meta text-sm">
          <img
            className="blog-card-avatar"
            src="https://res.cloudinary.com/dcbpjtd1r/image/upload/v1728449784/my-blog-post/xgfy0xnvyemkklcqodkg.jpg"
            alt={author}
          />
          <span className="blog-card-author">{author}</span>
          <span className="blog-card-separator">|</span>
          <span className="blog-card-date">{formattedDate}</span>
        </div>
      </div>
    </article>
  );
}

export default BlogCard;