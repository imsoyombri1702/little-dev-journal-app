const accountsStorageKey = "little-dev-journal-accounts";
const sessionStorageKey = "little-dev-journal-session";

function isAccount(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.fullName === "string" &&
    typeof value.username === "string" &&
    typeof value.email === "string" &&
    typeof value.password === "string"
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

  writeAccounts([...accounts, account]);
  return { status: "success" };
}

export function loginAccount({ email, password }) {
  const account = readAccounts().find(
    (storedAccount) => storedAccount.email.toLowerCase() === email.toLowerCase(),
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
