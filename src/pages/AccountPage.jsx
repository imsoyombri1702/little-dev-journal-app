import { useRef, useState } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Camera, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import defaultAvatar from "../assets/default-avatar.svg";
import { AccountSidebar } from "../components/account/AccountSidebar";
import PasswordToggle from "../components/ui/password-toggle";
import { changeCurrentPassword, updateCurrentProfile } from "../lib/auth";
import { isValidEmail } from "../lib/validation";

const maxProfileImageBytes = 1024 * 1024;

function AccountField({
  id,
  name,
  label,
  value,
  type = "text",
  autoComplete,
  error,
  onChange,
  endAction,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="account-field">
      <label className="account-label" htmlFor={id}>
        {label}
      </label>
      <div className="account-input-box">
        <input
          className={`account-input${endAction ? " account-input-with-action" : ""}`}
          id={id}
          name={name}
          type={type}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={onChange}
        />
        {endAction}
      </div>
      {error && (
        <p className="account-field-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function ProfileSettings({ account, onAccountUpdated, onNavigate }) {
  const formRef = useRef(null);
  const [values, setValues] = useState({
    fullName: account.fullName,
    username: account.username,
    email: account.email,
    profileImage: account.profileImage,
  });
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setSaveMessage("");
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose an image file.");
      toast.error("Choose an image file.");
      return;
    }

    if (file.size > maxProfileImageBytes) {
      setPhotoError("The image must be 1 MB or smaller.");
      toast.error("The image must be 1 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setPhotoError("Unable to read that image.");
        toast.error("Unable to read that image.");
        return;
      }
      setValues((current) => ({ ...current, profileImage: reader.result }));
      setPhotoError("");
      setSaveMessage("");
    };
    reader.onerror = () => {
      setPhotoError("Unable to read that image.");
      toast.error("Unable to read that image.");
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSaveMessage("");

    const nextErrors = {};
    if (!values.fullName.trim()) nextErrors.fullName = "Enter your name.";
    if (!values.username.trim()) nextErrors.username = "Enter a username.";
    if (!isValidEmail(values.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    try {
      const result = updateCurrentProfile(values);

      if (result.status === "duplicate") {
        setErrors(result.errors);
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
        toast.error("That email or username is already in use.");
        return;
      }

      if (result.status === "unauthenticated") {
        toast.error("Log in to update your profile.");
        onNavigate("/login", { replace: true });
        return;
      }

      onAccountUpdated();
      setSaveMessage("Profile saved successfully.");
      toast.success("Profile updated.");
    } catch (storageError) {
      console.error("Failed to update profile:", storageError);
      toast.error("Unable to save your profile. Please try again.");
    }
  }

  return (
    <section className="account-content">
      <header className="account-page-heading">
        <h1>Profile</h1>
        <p>Keep your name, username, and contact details up to date.</p>
      </header>

      <div className="account-paper">
        <form ref={formRef} className="account-form" onSubmit={handleSubmit}>
          <div className="account-photo-row">
            <img
              className="account-avatar"
              src={values.profileImage || defaultAvatar}
              alt={`${values.fullName || "Default"} profile`}
            />
            <div className="account-photo-controls">
              <span className="account-label">Profile photo</span>
              <input
                className="visually-hidden"
                id="profile-image"
                type="file"
                accept="image/*"
                aria-describedby="profile-image-help"
                onChange={handleImageChange}
              />
              <div className="account-photo-actions">
                <label
                  className="account-button account-upload-button"
                  htmlFor="profile-image"
                >
                  <Camera size={17} aria-hidden="true" />
                  <span>
                    {values.profileImage ? "Change photo" : "Upload photo"}
                  </span>
                </label>
                {values.profileImage && (
                  <button
                    className="account-text-button"
                    type="button"
                    onClick={() => {
                      setValues((current) => ({
                        ...current,
                        profileImage: null,
                      }));
                      setPhotoError("");
                      setSaveMessage("");
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="account-help" id="profile-image-help">
                PNG, JPG, or another image format up to 1 MB.
              </p>
              {photoError && (
                <p className="account-field-error" role="alert">
                  {photoError}
                </p>
              )}
            </div>
          </div>

          <div className="account-form-grid">
            <AccountField
              id="profile-full-name"
              name="fullName"
              label="Full name"
              value={values.fullName}
              autoComplete="name"
              error={errors.fullName}
              onChange={handleChange}
            />
            <AccountField
              id="profile-username"
              name="username"
              label="Username"
              value={values.username}
              autoComplete="username"
              error={errors.username}
              onChange={handleChange}
            />
            <AccountField
              id="profile-email"
              name="email"
              label="Email"
              type="email"
              value={values.email}
              autoComplete="email"
              error={errors.email}
              onChange={handleChange}
            />
          </div>

          {saveMessage && (
            <p className="account-save-status" role="status">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{saveMessage}</span>
            </p>
          )}

          <div className="account-form-actions">
            <button className="account-button account-submit" type="submit">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function PasswordSettings({ onAccountUpdated, onNavigate }) {
  const formRef = useRef(null);
  const [values, setValues] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [visibleFields, setVisibleFields] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  function toggleVisibility(field) {
    setVisibleFields((current) => ({ ...current, [field]: !current[field] }));
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    if (!values.currentPassword) {
      nextErrors.currentPassword = "Enter your current password.";
    }
    if (values.newPassword.length < 6) {
      nextErrors.newPassword = "Use at least 6 characters.";
    } else if (values.newPassword === values.currentPassword) {
      nextErrors.newPassword = "Choose a password you have not used.";
    }
    if (values.confirmPassword !== values.newPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    setIsConfirmOpen(true);
  }

  function handleConfirmChange() {
    try {
      const result = changeCurrentPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      if (result.status === "invalid-current-password") {
        setErrors((current) => ({
          ...current,
          currentPassword: "Your current password is incorrect.",
        }));
        setIsConfirmOpen(false);
        toast.error("Your current password is incorrect.");
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      if (result.status === "unauthenticated") {
        setIsConfirmOpen(false);
        toast.error("Log in to change your password.");
        onNavigate("/login", { replace: true });
        return;
      }

      setIsConfirmOpen(false);
      setValues({ currentPassword: "", newPassword: "", confirmPassword: "" });
      onAccountUpdated();
      toast.success("Password changed.");
    } catch (storageError) {
      console.error("Failed to change password:", storageError);
      setIsConfirmOpen(false);
      toast.error("Unable to change your password. Please try again.");
    }
  }

  return (
    <section className="account-content">
      <header className="account-page-heading">
        <h1>Reset password</h1>
        <p>Choose a new password to keep your account secure.</p>
      </header>

      <div className="account-paper account-password-paper">
        <form ref={formRef} className="account-form" onSubmit={handleSubmit}>
          <div className="account-form-grid account-password-fields">
            <AccountField
              id="current-password"
              name="currentPassword"
              label="Current password"
              type={visibleFields.currentPassword ? "text" : "password"}
              value={values.currentPassword}
              autoComplete="current-password"
              error={errors.currentPassword}
              onChange={handleChange}
              endAction={
                <PasswordToggle
                  shown={visibleFields.currentPassword}
                  label="current password"
                  className="account-password-toggle"
                  onClick={() => toggleVisibility("currentPassword")}
                />
              }
            />
            <AccountField
              id="new-password"
              name="newPassword"
              label="New password"
              type={visibleFields.newPassword ? "text" : "password"}
              value={values.newPassword}
              autoComplete="new-password"
              error={errors.newPassword}
              onChange={handleChange}
              endAction={
                <PasswordToggle
                  shown={visibleFields.newPassword}
                  label="new password"
                  className="account-password-toggle"
                  onClick={() => toggleVisibility("newPassword")}
                />
              }
            />
            <AccountField
              id="confirm-password"
              name="confirmPassword"
              label="Confirm new password"
              type={visibleFields.confirmPassword ? "text" : "password"}
              value={values.confirmPassword}
              autoComplete="new-password"
              error={errors.confirmPassword}
              onChange={handleChange}
              endAction={
                <PasswordToggle
                  shown={visibleFields.confirmPassword}
                  label="confirm new password"
                  className="account-password-toggle"
                  onClick={() => toggleVisibility("confirmPassword")}
                />
              }
            />
          </div>
          <p className="account-help">
            Use at least 6 characters and avoid reusing your current password.
          </p>
          <div className="account-form-actions">
            <button className="account-button account-submit" type="submit">
              Reset password
            </button>
          </div>
        </form>
      </div>

      <AlertDialog.Root open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="login-dialog-backdrop" />
          <AlertDialog.Viewport className="login-dialog-viewport">
            <AlertDialog.Popup className="login-dialog account-confirm-dialog">
              <AlertDialog.Close
                className="login-dialog-close"
                aria-label="Cancel password change"
              >
                <X aria-hidden="true" />
              </AlertDialog.Close>
              <AlertDialog.Title className="login-dialog-title">
                Change your password?
              </AlertDialog.Title>
              <AlertDialog.Description className="login-dialog-description">
                Your current password will stop working as soon as you confirm.
              </AlertDialog.Description>
              <div className="account-dialog-actions">
                <AlertDialog.Close className="account-button account-cancel">
                  Cancel
                </AlertDialog.Close>
                <button
                  className="account-button account-submit"
                  type="button"
                  onClick={handleConfirmChange}
                >
                  Confirm change
                </button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </section>
  );
}

function AccountPage({ section, account, onAccountUpdated, onNavigate }) {
  const isProfile = section === "profile";

  return (
    <main className="account-page">
      <AccountSidebar
        section={isProfile ? "profile" : "password"}
        onNavigate={onNavigate}
      />
      {isProfile ? (
        <ProfileSettings
          key={account.email}
          account={account}
          onAccountUpdated={onAccountUpdated}
          onNavigate={onNavigate}
        />
      ) : (
        <PasswordSettings
          onAccountUpdated={onAccountUpdated}
          onNavigate={onNavigate}
        />
      )}
    </main>
  );
}

export default AccountPage;
