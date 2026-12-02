export function NavBar() {
  return (
    <nav className="navbar">
      <a href="/" className="brand" aria-label="Home">
        hh.
      </a>
      <div className="nav-actions">
        <a href="/login" className="button button-outline">
          Log in
        </a>
        <a href="/signup" className="button button-dark">
          Sign up
        </a>
      </div>
    </nav>
  );
}
