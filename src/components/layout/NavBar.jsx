import logo from "../../assets/logo.svg";
import defaultAvatar from "../../assets/default-avatar.svg";
import {
  Bell,
  ChevronDown,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  markAllCurrentNotificationsRead,
  markCurrentNotificationRead,
} from "../../lib/auth.js";
import { formatNotificationTime } from "../../lib/date";
import { handleClientNavClick } from "../../lib/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const userLinks = [
  { label: "Profile", href: "/profile", Icon: UserRound },
  { label: "Reset password", href: "/reset-password", Icon: KeyRound },
  { label: "Admin panel", href: "/admin/articles", Icon: LayoutDashboard },
];

export function NavBar({ account, onAccountUpdated, onLogout, onNavigate }) {
  const notifications = [...(account?.notifications ?? [])].reverse();
  const unreadCount = notifications.filter((item) => !item.read).length;

  function onNavLinkClick(event, to) {
    handleClientNavClick(event, to, onNavigate);
  }

  function handleNotificationClick(event, notification) {
    if (markCurrentNotificationRead(notification.id)) {
      onAccountUpdated?.();
    }
    onNavLinkClick(event, notification.href);
  }

  function handleMarkAllRead() {
    if (markAllCurrentNotificationsRead()) {
      onAccountUpdated?.();
      toast.success("All notifications marked as read.");
    }
  }

  return (
    <nav className="navbar">
      <a
        href="/"
        className="navbar-logo"
        onClick={(event) => onNavLinkClick(event, "/")}
      >
        <img src={logo} alt="Little Dev Journal Logo" />
      </a>

      {account ? (
        <div className="nav-user-area">
          <DropdownMenu>
            <DropdownMenuTrigger
              className="nav-icon-button nav-notif-trigger"
              aria-label={`Notifications${
                unreadCount > 0 ? `, ${unreadCount} unread` : ""
              }`}
            >
              <Bell size={20} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="nav-notif-badge" aria-hidden="true">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="nav-dropdown-content nav-notif-menu">
              <div className="nav-notif-header">
                <span className="nav-notif-title">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="nav-notif-mark-all"
                    onClick={handleMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="nav-notif-empty">No notifications yet.</p>
              ) : (
                <div className="nav-notif-list">
                  {notifications.map((notification) => (
                    <DropdownMenuItem
                      key={notification.id}
                      className={`nav-notif-item${
                        notification.read ? "" : " is-unread"
                      }`}
                      render={
                        <a
                          href={notification.href}
                          onClick={(event) =>
                            handleNotificationClick(event, notification)
                          }
                        />
                      }
                    >
                      <span className="nav-notif-item-head">
                        <span className="nav-notif-item-title">
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <span
                            className="nav-notif-dot"
                            aria-label="Unread"
                          />
                        )}
                      </span>
                      <span className="nav-notif-item-message">
                        {notification.message}
                      </span>
                      <span className="nav-notif-item-time">
                        {formatNotificationTime(notification.createdAt)}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="nav-account-desktop">
            <DropdownMenu>
              <DropdownMenuTrigger
                className="nav-account-trigger"
                aria-label="Open account menu"
              >
                <img
                  className="nav-account-avatar"
                  src={account.profileImage || defaultAvatar}
                  alt=""
                />
                <span className="nav-account-name">{account.fullName}</span>
                <ChevronDown size={16} aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="nav-dropdown-content nav-account-menu">
                <div className="nav-account-summary">
                  <strong>{account.fullName}</strong>
                  <span>{account.email}</span>
                </div>
                {userLinks.map(({ label, href, Icon }) => (
                  <DropdownMenuItem
                    key={href}
                    className="nav-dropdown-item"
                    render={
                      <a
                        href={href}
                        onClick={(event) => onNavLinkClick(event, href)}
                      />
                    }
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{label}</span>
                  </DropdownMenuItem>
                ))}
                <div className="nav-dropdown-divider" />
                <DropdownMenuItem
                  className="nav-dropdown-item nav-dropdown-logout"
                  onClick={() => onLogout?.()}
                >
                  <LogOut size={17} aria-hidden="true" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mobile-account-menu">
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Open account menu">
                <MenuIcon aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <div className="mobile-account-summary">
                  <img
                    className="nav-account-avatar"
                    src={account.profileImage || defaultAvatar}
                    alt=""
                  />
                  <div>
                    <strong>{account.fullName}</strong>
                    <span>{account.email}</span>
                  </div>
                </div>
                {userLinks.map(({ label, href, Icon }) => (
                  <DropdownMenuItem
                    key={href}
                    render={
                      <a
                        href={href}
                        className="button button-outline mobile-account-link"
                        onClick={(event) => onNavLinkClick(event, href)}
                      />
                    }
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>{label}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem
                  className="button button-dark mobile-account-link"
                  onClick={() => onLogout?.()}
                >
                  <LogOut size={20} aria-hidden="true" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ) : (
        <>
          <div className="nav-actions">
            <a
              href="/login"
              className="button button-outline"
              onClick={(event) => onNavLinkClick(event, "/login")}
            >
              Log in
            </a>
            <a
              href="/signup"
              className="button button-dark"
              onClick={(event) => onNavLinkClick(event, "/signup")}
            >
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
                      onClick={(event) => onNavLinkClick(event, "/login")}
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
                      onClick={(event) => onNavLinkClick(event, "/signup")}
                    />
                  }
                >
                  Sign up
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      )}
    </nav>
  );
}
