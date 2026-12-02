import "./App.css";
import { NavBar } from "./components/navBar";
import { HeroSection } from "./components/HeroSection";


function App() {
  return (
    <div className="page">
      <NavBar />
      <HeroSection />
    </div>
  );
}

export default App;
