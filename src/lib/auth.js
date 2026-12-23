const accountsStorageKey = "little-dev-journal-accounts";
const sessionStorageKey = "little-dev-journal-session";

function isNotification(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.message === "string" &&
    typeof value.href === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.read === "boolean"
  );
}

function isAccount(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.fullName === "string" &&
    typeof value.username === "string" &&
    typeof value.email === "string" &&
    typeof value.password === "string" &&
    (value.profileImage === undefined ||
      value.profileImage === null ||
      typeof value.profileImage === "string") &&
    (value.notifications === undefined ||
      (Array.isArray(value.notifications) &&
        value.notifications.every(isNotification)))
  );
}

function readAccounts() {
  const serializedAccounts = window.localStorage.getItem(accountsStorageKey);

  if (!serializedAccounts) {
    return [];
  }

  const accounts = JSON.parse(serializedAccounts);

  if (!Array.isArray(accounts) || !accounts.every(isAccount)) {
    throw new Error("Stored account data is invalid.");
  }

  return accounts;
}

function writeAccounts(accounts) {
  window.localStorage.setItem(accountsStorageKey, JSON.stringify(accounts));
}

function readSession() {
  const serializedSession = window.localStorage.getItem(sessionStorageKey);

  if (!serializedSession) {
    return null;
  }

  const session = JSON.parse(serializedSession);
  if (!session || typeof session.email !== "string") {
    throw new Error("Stored session data is invalid.");
  }

  return session;
}

function writeSession(account) {
  window.localStorage.setItem(
    sessionStorageKey,
    JSON.stringify({
      email: account.email,
      fullName: account.fullName,
      username: account.username,
    }),
  );
}

function createNotification(title, message, href) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title,
    message,
    href,
    createdAt: new Date().toISOString(),
    read: false,
  };
}

function appendNotification(account, notification) {
  return {
    ...account,
    notifications: [...(account.notifications ?? []), notification],
  };
}

function getCurrentAccountRecord(accounts, session) {
  if (!session) {
    return { account: null, index: -1 };
  }

  const index = accounts.findIndex(
    (account) => account.email.toLowerCase() === session.email.toLowerCase(),
  );

  return { account: accounts[index] ?? null, index };
}

export function registerAccount(account) {
  const accounts = readAccounts();
  const email = account.email.toLowerCase();
  const username = account.username.toLowerCase();
  const errors = {};

  if (accounts.some((storedAccount) => storedAccount.email.toLowerCase() === email)) {
    errors.email = "This email is already in use.";
  }

  if (
    accounts.some(
      (storedAccount) => storedAccount.username.toLowerCase() === username,
    )
  ) {
    errors.username = "This username is already in use.";
  }

  if (Object.keys(errors).length > 0) {
    return { status: "duplicate", errors };
  }

  const savedAccount = appendNotification(
    { ...account, profileImage: null },
    createNotification(
      "Welcome to your account",
      "Add a profile photo and keep your details up to date.",
      "/profile",
    ),
  );

  writeAccounts([...accounts, savedAccount]);
  return { status: "success" };
}

export function loginAccount({ email, password }) {
  const accounts = readAccounts();
  const accountIndex = accounts.findIndex(
    (storedAccount) => storedAccount.email.toLowerCase() === email.toLowerCase(),
  );
  const account = accounts[accountIndex];

  if (!account) {
    return { status: "not-found" };
  }

  if (account.password !== password) {
    return { status: "invalid-password" };
  }

  if (!account.notifications?.length) {
    accounts[accountIndex] = appendNotification(
      account,
      createNotification(
        "Welcome to your account",
        "Add a profile photo and keep your details up to date.",
        "/profile",
      ),
    );
    writeAccounts(accounts);
  }

  writeSession(account);

  return { status: "success" };
}

export function getCurrentAccount() {
  const session = readSession();
  const accounts = readAccounts();
  const { account } = getCurrentAccountRecord(accounts, session);

  if (!account) {
    return null;
  }

  return {
    fullName: account.fullName,
    username: account.username,
    email: account.email,
    profileImage: account.profileImage ?? null,
    notifications: account.notifications ?? [],
  };
}

export function updateCurrentProfile({
  fullName,
  username,
  email,
  profileImage,
}) {
  const session = readSession();
  const accounts = readAccounts();
  const { account, index } = getCurrentAccountRecord(accounts, session);

  if (!account) {
    return { status: "unauthenticated" };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim();
  const errors = {};

  if (
    accounts.some(
      (storedAccount, accountIndex) =>
        accountIndex !== index &&
        storedAccount.email.toLowerCase() === normalizedEmail,
    )
  ) {
    errors.email = "This email is already in use.";
  }

  if (
    accounts.some(
      (storedAccount, accountIndex) =>
        accountIndex !== index &&
        storedAccount.username.toLowerCase() ===
          normalizedUsername.toLowerCase(),
    )
  ) {
    errors.username = "This username is already in use.";
  }

  if (Object.keys(errors).length > 0) {
    return { status: "duplicate", errors };
  }

  const updatedAccount = appendNotification(
    {
      ...account,
      fullName: fullName.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      profileImage: profileImage ?? null,
    },
    createNotification(
      "Profile updated",
      "Your profile details were saved.",
      "/profile",
    ),
  );

  accounts[index] = updatedAccount;
  writeAccounts(accounts);
  writeSession(updatedAccount);

  return { status: "success" };
}

export function changeCurrentPassword({ currentPassword, newPassword }) {
  const session = readSession();
  const accounts = readAccounts();
  const { account, index } = getCurrentAccountRecord(accounts, session);

  if (!account) {
    return { status: "unauthenticated" };
  }

  if (account.password !== currentPassword) {
    return { status: "invalid-current-password" };
  }

  accounts[index] = appendNotification(
    { ...account, password: newPassword },
    createNotification(
      "Password changed",
      "Your account password was changed.",
      "/reset-password",
    ),
  );
  writeAccounts(accounts);

  return { status: "success" };
}

export function markCurrentNotificationRead(notificationId) {
  const session = readSession();
  const accounts = readAccounts();
  const { account, index } = getCurrentAccountRecord(accounts, session);

  if (!account) {
    return false;
  }

  const notifications = account.notifications ?? [];
  const notificationIndex = notifications.findIndex(
    (notification) => notification.id === notificationId,
  );

  if (
    notificationIndex < 0 ||
    notifications[notificationIndex].read
  ) {
    return false;
  }

  const nextNotifications = notifications.map((notification, index) =>
    index === notificationIndex ? { ...notification, read: true } : notification,
  );

  accounts[index] = { ...account, notifications: nextNotifications };
  writeAccounts(accounts);
  return true;
}

export function markAllCurrentNotificationsRead() {
  const session = readSession();
  const accounts = readAccounts();
  const { account, index } = getCurrentAccountRecord(accounts, session);

  if (!account) {
    return false;
  }

  const notifications = account.notifications ?? [];
  if (!notifications.some((notification) => !notification.read)) {
    return false;
  }

  accounts[index] = {
    ...account,
    notifications: notifications.map((notification) => ({
      ...notification,
      read: true,
    })),
  };
  writeAccounts(accounts);
  return true;
}

export function getAccountsSummary() {
  return readAccounts().map((account) => ({
    fullName: account.fullName,
    username: account.username,
    email: account.email,
    hasPhoto: Boolean(account.profileImage),
    notificationCount: account.notifications?.length ?? 0,
  }));
}

export function logoutAccount() {
  window.localStorage.removeItem(sessionStorageKey);
}
