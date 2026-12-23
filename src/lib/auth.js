const accountsStorageKey = "little-dev-journal-accounts";
const sessionStorageKey = "little-dev-journal-session";

function isAccount(value) {
  return (
    Boolean(value) &&
    typeof value === "object" &&
    typeof value.fullName === "string" &&
    typeof value.username === "string" &&
    typeof value.email === "string" &&
    typeof value.password === "string"
  );
}

function safeParseJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function readAccounts() {
  const parsed = safeParseJson(
    window.localStorage.getItem(accountsStorageKey),
    [],
  );
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.filter(isAccount);
}

function writeAccounts(accounts) {
  window.localStorage.setItem(accountsStorageKey, JSON.stringify(accounts));
}

function getSessionEmail() {
  const session = safeParseJson(
    window.localStorage.getItem(sessionStorageKey),
    null,
  );
  return typeof session?.email === "string"
    ? session.email.trim().toLowerCase()
    : "";
}

export function registerAccount(account) {
  const fullName = account.fullName.trim();
  const email = account.email.trim().toLowerCase();
  const username = account.username.trim().toLowerCase();
  const errors = {};

  const accounts = readAccounts();

  if (accounts.some((stored) => stored.email.toLowerCase() === email)) {
    errors.email = "This email is already in use.";
  }

  if (accounts.some((stored) => stored.username.toLowerCase() === username)) {
    errors.username = "This username is already in use.";
  }

  if (Object.keys(errors).length > 0) {
    return { status: "duplicate", errors };
  }

  const normalizedAccount = {
    ...account,
    fullName,
    email,
    username,
    notifications: Array.isArray(account.notifications)
      ? account.notifications
      : [],
  };

  writeAccounts([...accounts, normalizedAccount]);
  return { status: "success" };
}

export function loginAccount({ email, password }) {
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const account = readAccounts().find(
    (stored) => stored.email.toLowerCase() === normalizedEmail,
  );

  if (!account) {
    return { status: "not-found" };
  }

  if (account.password !== password) {
    return { status: "invalid-password" };
  }

  window.localStorage.setItem(
    sessionStorageKey,
    JSON.stringify({
      email: account.email,
      fullName: account.fullName,
      username: account.username,
    }),
  );

  return { status: "success" };
}

export function logoutAccount() {
  window.localStorage.removeItem(sessionStorageKey);
}

export function getCurrentAccount() {
  const sessionEmail = getSessionEmail();
  if (!sessionEmail) {
    return null;
  }

  const accounts = readAccounts();
  return (
    accounts.find(
      (account) => account.email.toLowerCase() === sessionEmail,
    ) ?? null
  );
}

export function updateCurrentProfile(profilePatch = {}) {
  const sessionEmail = getSessionEmail();
  if (!sessionEmail) {
    return { status: "not-authenticated" };
  }

  const accounts = readAccounts();
  const currentIndex = accounts.findIndex(
    (account) => account.email.toLowerCase() === sessionEmail,
  );

  if (currentIndex === -1) {
    return { status: "not-found" };
  }

  const nextFullName =
    typeof profilePatch.fullName === "string"
      ? profilePatch.fullName.trim()
      : accounts[currentIndex].fullName;
  const nextUsername =
    typeof profilePatch.username === "string"
      ? profilePatch.username.trim().toLowerCase()
      : accounts[currentIndex].username;
  const nextEmail =
    typeof profilePatch.email === "string"
      ? profilePatch.email.trim().toLowerCase()
      : accounts[currentIndex].email;

  const errors = {};
  if (
    accounts.some(
      (account, index) =>
        index !== currentIndex && account.email.toLowerCase() === nextEmail,
    )
  ) {
    errors.email = "This email is already in use.";
  }

  if (
    accounts.some(
      (account, index) =>
        index !== currentIndex && account.username.toLowerCase() === nextUsername,
    )
  ) {
    errors.username = "This username is already in use.";
  }

  if (Object.keys(errors).length > 0) {
    return { status: "duplicate", errors };
  }

  const updatedAccount = {
    ...accounts[currentIndex],
    ...profilePatch,
    fullName: nextFullName,
    username: nextUsername,
    email: nextEmail,
  };

  const updatedAccounts = accounts.map((account, index) =>
    index === currentIndex ? updatedAccount : account,
  );

  writeAccounts(updatedAccounts);
  window.localStorage.setItem(
    sessionStorageKey,
    JSON.stringify({
      email: updatedAccount.email,
      fullName: updatedAccount.fullName,
      username: updatedAccount.username,
    }),
  );

  return { status: "success", account: updatedAccount };
}

export function changeCurrentPassword({ currentPassword, newPassword }) {
  const sessionEmail = getSessionEmail();
  if (!sessionEmail) {
    return { status: "not-authenticated" };
  }

  if (typeof newPassword !== "string" || newPassword.length === 0) {
    return { status: "invalid-password" };
  }

  const accounts = readAccounts();
  let status = "not-found";

  const updatedAccounts = accounts.map((account) => {
    if (account.email.toLowerCase() !== sessionEmail) {
      return account;
    }

    if (account.password !== currentPassword) {
      status = "invalid-password";
      return account;
    }

    status = "success";
    return {
      ...account,
      password: newPassword,
    };
  });

  if (status === "success") {
    writeAccounts(updatedAccounts);
  }

  return { status };
}

export function getAccountsSummary() {
  const accounts = readAccounts();

  return accounts.map((account) => {
    const notifications = Array.isArray(account.notifications)
      ? account.notifications
      : [];
    const unreadNotifications = notifications.filter(
      (item) => !(item.read ?? item.isRead),
    ).length;

    return {
      fullName: account.fullName,
      username: account.username,
      email: account.email,
      role: account.role ?? "user",
      createdAt: account.createdAt ?? null,
      notificationCount: notifications.length,
      unreadNotifications,
    };
  });
}

export function markCurrentNotificationRead(notificationId) {
  const sessionEmail = getSessionEmail();
  if (!sessionEmail || !notificationId) {
    return false;
  }

  const accounts = readAccounts();
  let changed = false;

  const updatedAccounts = accounts.map((account) => {
    if (account.email.toLowerCase() !== sessionEmail) {
      return account;
    }

    if (!Array.isArray(account.notifications)) {
      return account;
    }

    const notifications = account.notifications.map((notification) => {
      if (notification.id !== notificationId) {
        return notification;
      }
      if (notification.read && notification.isRead) {
        return notification;
      }
      changed = true;
      return {
        ...notification,
        read: true,
        isRead: true,
      };
    });

    return { ...account, notifications };
  });

  if (changed) {
    writeAccounts(updatedAccounts);
  }

  return changed;
}

export function markAllCurrentNotificationsRead() {
  const sessionEmail = getSessionEmail();
  if (!sessionEmail) {
    return false;
  }

  const accounts = readAccounts();
  let changed = false;

  const updatedAccounts = accounts.map((account) => {
    if (account.email.toLowerCase() !== sessionEmail) {
      return account;
    }

    if (!Array.isArray(account.notifications) || account.notifications.length === 0) {
      return account;
    }

    const notifications = account.notifications.map((notification) => {
      if (notification.read && notification.isRead) {
        return notification;
      }
      changed = true;
      return {
        ...notification,
        read: true,
        isRead: true,
      };
    });

    return {
      ...account,
      notifications,
    };
  });

  if (changed) {
    writeAccounts(updatedAccounts);
  }

  return changed;
}