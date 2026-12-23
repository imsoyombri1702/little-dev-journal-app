import { KeyRound, LayoutDashboard, UserRound } from "lucide-react";
import { handleClientNavClick } from "../../lib/navigation";

const sidebarLinks = [
  { id: "profile", label: "Profile", href: "/profile", Icon: UserRound },
  {
    id: "password",
    label: "Reset password",
    href: "/reset-password",
    Icon: KeyRound,
  },
  {
    id: "admin",
    label: "Admin panel",
    href: "/admin",
    Icon: LayoutDashboard,
  },
];

export function AccountSidebar({ section, onNavigate }) {
  return (
    <aside className="account-sidebar">
      <h2 className="account-sidebar-title">Your account</h2>
      <nav className="account-sidebar-nav" aria-label="Account settings">
        {sidebarLinks.map(({ id, label, href, Icon }) => (
          <a
            key={id}
            className={`account-sidebar-link${section === id ? " is-active" : ""}`}
            href={href}
            aria-current={section === id ? "page" : undefined}
            onClick={(event) => handleClientNavClick(event, href, onNavigate)}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
