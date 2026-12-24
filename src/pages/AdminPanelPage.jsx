import { AccountSidebar } from "../components/account/AccountSidebar";
import { ArticleForm } from "../components/admin/ArticleForm";
import { ArticleManagement } from "../components/admin/ArticleManagement";
import { CategoryForm } from "../components/admin/CategoryForm";
import { CategoryManagement } from "../components/admin/CategoryManagement";
import { NotificationList } from "../components/admin/NotificationList";

function AdminPanelPage({ view, account, onAccountUpdated, onNavigate }) {
  let content = null;

  if (view.name === "articles") {
    content = <ArticleManagement onNavigate={onNavigate} />;
  } else if (view.name === "article-form") {
    content = (
      <ArticleForm
        key={`${view.mode}-${view.id ?? "new"}`}
        mode={view.mode}
        articleId={view.id}
        account={account}
        onNavigate={onNavigate}
      />
    );
  } else if (view.name === "categories") {
    content = <CategoryManagement onNavigate={onNavigate} />;
  } else if (view.name === "category-form") {
    content = (
      <CategoryForm
        key={`${view.mode}-${view.id ?? "new"}`}
        mode={view.mode}
        categoryId={view.id}
        onNavigate={onNavigate}
      />
    );
  } else if (view.name === "notifications") {
    content = (
      <NotificationList
        account={account}
        onAccountUpdated={onAccountUpdated}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <main className="account-page">
      <AccountSidebar section={view.section} onNavigate={onNavigate} />
      {content}
    </main>
  );
}

export default AdminPanelPage;
