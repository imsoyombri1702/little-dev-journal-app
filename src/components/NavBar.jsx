import logo from "../assets/logo.svg";

export function NavBar() {
  return (
    <nav className="navbar">
      <a href="/" className="navbar-logo">
        <img src={logo} alt="Little Dev Journal Logo" />  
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
