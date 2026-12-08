import logo from "../assets/logo.svg";
import { Menu as MenuIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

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
      <div className="mobile-account-menu">
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Open login and sign up menu">
            <MenuIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              render={
                <a
                  href="/login"
                  className="button button-outline mobile-account-link"
                />
              }
            >
              Log in
            </DropdownMenuItem>
            <DropdownMenuItem
              render={
                <a
                  href="/signup"
                  className="button button-dark mobile-account-link"
                />
              }
            >
              Sign up
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
