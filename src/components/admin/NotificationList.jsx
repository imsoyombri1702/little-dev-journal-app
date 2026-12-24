import { adminNotifications } from "../../data/adminNotifications";
import { markCurrentNotificationRead } from "../../lib/auth";
import { formatNotificationTime } from "../../lib/date";
import { handleClientNavClick } from "../../lib/navigation";

export function NotificationList({ account, onAccountUpdated, onNavigate }) {
  const accountNotifications = Array.isArray(account?.notifications)
    ? account.notifications
    : [];
  const notifications =
    accountNotifications.length > 0 ? accountNotifications : adminNotifications;

  function handleView(event, notification) {
    if (accountNotifications.some((item) => item.id === notification.id)) {
      if (markCurrentNotificationRead(notification.id)) {
        onAccountUpdated?.();
      }
    }
    handleClientNavClick(event, notification.href || "/admin/articles", onNavigate);
  }

  return (
    <section className="account-content">
      <header className="account-page-heading">
        <h1>Notification</h1>
        <p>Open a notice to jump to the page it belongs to.</p>
      </header>

      <div className="account-paper">
        {notifications.length === 0 ? (
          <p className="admin-empty">No notifications yet.</p>
        ) : (
          <ul className="admin-notice-list">
            {notifications.map((notification) => {
              const href = notification.href || "/admin/articles";
              const isUnread = !(notification.read ?? notification.isRead);
              return (
                <li
                  key={notification.id}
                  className={`admin-notice${isUnread ? " is-unread" : ""}`}
                >
                  <div>
                    <h2>{notification.title}</h2>
                    <p>{notification.message}</p>
                    <time dateTime={notification.createdAt}>
                      {formatNotificationTime(notification.createdAt)}
                    </time>
                  </div>
                  <a
                    className="account-button account-submit"
                    href={href}
                    onClick={(event) => handleView(event, notification)}
                  >
                    View
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
