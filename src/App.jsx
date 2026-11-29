import heroImg from "./assets/hero.jpg";
import "./App.css";

function NavBar() {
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

function HeroSection() {
  return (
    <main className="hero">
      <div className="hero-copy">
        <h1>
          Stay
          <br />
          Informed,
          <br />
          Stay Inspired
        </h1>
        <p>
          Discover a World of Knowledge at Your Fingertips. Your Daily Dose of
          Inspiration and Information.
        </p>
      </div>
      <img className="hero-image" src={heroImg} alt="A person with a cat outdoors" />
      <div className="author">
        <p className="eyebrow">- Author</p>
        <h2>Thompson P.</h2>
        <p>
          I am a pet enthusiast and freelance writer who specializes in animal
          behavior and care. With a deep love for cats, I enjoy sharing insights
          on feline companionship and wellness.
        </p>
        <p>
          When I&apos;m not writing, I spend time volunteering at my local animal
          shelter, helping cats find loving homes.
        </p>
      </div>
    </main>
  );
}

function App() {
  return (
    <div className="page">
      <NavBar />
      <HeroSection />
    </div>
  );
}

export default App;
