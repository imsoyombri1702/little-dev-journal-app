import { Bell, Image, Users } from "lucide-react";
import { AccountSidebar } from "../components/account/AccountSidebar";
import { getAccountsSummary } from "../lib/auth";

function AdminPanelPage({ account, onNavigate }) {
  const accounts = getAccountsSummary();
  const totalNotifications = accounts.reduce(
    (sum, item) => sum + item.notificationCount,
    0,
  );
  const customPhotoCount = accounts.filter((item) => item.hasPhoto).length;

  return (
    <main className="account-page">
      <AccountSidebar section="admin" onNavigate={onNavigate} />
      <section className="account-content">
        <header className="account-page-heading">
          <h1>Admin panel</h1>
          <p>
            Signed in as <strong>{account.fullName}</strong> (@
            {account.username}). Overview of locally stored accounts.
          </p>
        </header>

        <div className="admin-stats">
          <div className="admin-stat-card">
            <span className="admin-stat-icon" aria-hidden="true">
              <Users size={22} />
            </span>
            <div>
              <p className="admin-stat-label">Registered accounts</p>
              <p className="admin-stat-value">{accounts.length}</p>
            </div>
          </div>

          <div className="admin-stat-card admin-stat-card-blue">
            <span className="admin-stat-icon" aria-hidden="true">
              <Image size={22} />
            </span>
            <div>
              <p className="admin-stat-label">Custom avatars</p>
              <p className="admin-stat-value">{customPhotoCount}</p>
            </div>
          </div>

          <div className="admin-stat-card admin-stat-card-yellow">
            <span className="admin-stat-icon" aria-hidden="true">
              <Bell size={22} />
            </span>
            <div>
              <p className="admin-stat-label">Notifications sent</p>
              <p className="admin-stat-value">{totalNotifications}</p>
            </div>
          </div>
        </div>

        <div className="account-paper">
          <h2 className="admin-table-title">Accounts directory</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Avatar</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((item) => (
                  <tr key={item.email}>
                    <td>{item.fullName}</td>
                    <td>@{item.username}</td>
                    <td>{item.email}</td>
                    <td>
                      <span
                        className={`admin-badge${item.hasPhoto ? " is-custom" : ""}`}
                      >
                        {item.hasPhoto ? "Custom" : "Default"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AdminPanelPage;
