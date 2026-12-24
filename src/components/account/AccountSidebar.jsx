import {
  Bell,
  FileText,
  KeyRound,
  Tags,
  UserRound,
} from "lucide-react";
import { handleClientNavClick } from "../../lib/navigation";

const sidebarLinks = [
  {
    id: "articles",
    label: "Article management",
    href: "/admin/articles",
    Icon: FileText,
  },
  {
    id: "categories",
    label: "Category management",
    href: "/admin/categories",
    Icon: Tags,
  },
  { id: "profile", label: "Profile", href: "/profile", Icon: UserRound },
  {
    id: "notifications",
    label: "Notification",
    href: "/admin/notifications",
    Icon: Bell,
  },
  {
    id: "password",
    label: "Reset password",
    href: "/reset-password",
    Icon: KeyRound,
  },
];

export function AccountSidebar({ section, onNavigate }) {
  return (
    <aside className="account-sidebar">
      <h2 className="account-sidebar-title">Admin</h2>
      <nav className="account-sidebar-nav">
        {sidebarLinks.map(({ id, label, href, Icon }) => (
          <a
            key={id}
            className={`account-sidebar-link${section === id ? " is-active" : ""}`}
            href={href}
            onClick={(event) => handleClientNavClick(event, href, onNavigate)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
