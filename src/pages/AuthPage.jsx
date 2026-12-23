/*
From Uiverse.io by mamyapro123 - https://uiverse.io/mamyapro123/curvy-bear-51
MIT License, Copyright (c) mamyapro123 (Hari Bro)
*/
import { useRef, useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { toast } from "sonner";
import PasswordToggle from "../components/ui/password-toggle";
import { loginAccount, registerAccount } from "../lib/auth";
import { handleClientNavClick } from "../lib/navigation";
import { isValidEmail } from "../lib/validation";

function getFieldError(name, rawValue, isSignup) {
  const value = name === "password" ? rawValue : rawValue.trim();

  if (name === "fullName" && isSignup) {
    return value ? "" : "Please enter your full name.";
  }

  if (name === "username" && isSignup) {
    return value ? "" : "Please enter a username.";
  }

  if (name === "email") {
    if (!value) return "Please enter your email.";
    if (!isValidEmail(value)) return "Email must be a valid email.";
    return "";
  }

  if (name === "password") {
    if (!value) return "Please enter your password.";
    if (isSignup && value.length < 6) {
      return "Password must be at least 6 characters.";
    }
    return "";
  }

  return "";
}

function focusFirstInvalid(formElement) {
  requestAnimationFrame(() => {
    formElement?.querySelector('[aria-invalid="true"]')?.focus();
  });
}

function DoodleDecorations() {
  return (
    <>
      <svg
        className="doodle-svg doodle-star"
        viewBox="0 0 24 24"
        fill="#ffd166"
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      <svg
        className="doodle-svg doodle-sparkle"
        viewBox="0 0 24 24"
        fill="#06d6a0"
        stroke="var(--ink)"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M12 2 Q12 12 22 12 Q12 12 12 22 Q12 12 2 12 Q12 12 12 2 Z" />
      </svg>
      <svg
        className="doodle-svg doodle-swirl"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M3 12 C 3 5 10 5 16 5 C 20 5 21 9 18 12 C 15 15 10 13 12 9 C 14 5 22 9 21 16" />
      </svg>
    </>
  );
}

function DoodleField({
  id,
  name,
  label,
  type = "text",
  placeholder,
  value,
  error,
  hint,
  autoComplete,
  onChange,
  onBlur,
  endAction,
}) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="doodle-input-wrapper">
      <div className="doodle-label-row">
        <label className="doodle-label" htmlFor={id}>
          {label}
        </label>
        {hint && (
          <span className="doodle-hint" id={`${id}-hint`}>
            {hint}
          </span>
        )}
      </div>
      <div className="doodle-input-box">
        <input
          className={`doodle-input${error ? " doodle-input-invalid" : ""}${
            endAction ? " doodle-input-with-action" : ""
          }`}
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          onChange={onChange}
          onBlur={onBlur}
        />
        {endAction}
      </div>
      {error && (
        <p className="doodle-field-error" id={`${id}-error`} role="alert">
          <AlertCircle size={13} strokeWidth={2.2} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function AuthSuccessPage({ onNavigate }) {
  return (
    <main className="auth-page">
      <div className="doodle-wrapper">
        <div className="doodle-card-scene doodle-success-scene">
          <DoodleDecorations />
          <section className="doodle-card-front doodle-success-card">
            <span className="doodle-success-icon" aria-hidden="true">
              <Check size={34} strokeWidth={2.75} />
            </span>
            <h1 className="doodle-title">Registration success</h1>
            <a
              className="doodle-btn doodle-btn-link"
              href="/login"
              onClick={(event) => handleClientNavClick(event, "/login", onNavigate)}
            >
              Continue
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}

function AuthPage({ mode, onNavigate }) {
  const isSignup = mode === "signup";
  const loginFormRef = useRef(null);
  const signupFormRef = useRef(null);

  const [loginValues, setLoginValues] = useState({ email: "", password: "" });
  const [signupValues, setSignupValues] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [loginErrors, setLoginErrors] = useState({});
  const [signupErrors, setSignupErrors] = useState({});
  const [loginFormError, setLoginFormError] = useState("");
  const [signupFormError, setSignupFormError] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  function handleModeToggle(nextIsSignup) {
    setLoginFormError("");
    setSignupFormError("");
    const nextPath = nextIsSignup ? "/signup" : "/login";
    if (onNavigate) {
      onNavigate(nextPath, { replace: true });
    } else {
      window.history.replaceState(null, "", nextPath);
    }
  }

  function handleSwitchKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleModeToggle(!isSignup);
    }
  }

  function createChangeHandler(setValues, setErrors, setFormError) {
    return (event) => {
      const { name, value } = event.target;
      setValues((current) => ({ ...current, [name]: value }));
      setErrors((current) => {
        if (!current[name]) return current;
        const next = { ...current };
        delete next[name];
        return next;
      });
      setFormError("");
    };
  }

  function createBlurHandler(isSignupForm, setErrors) {
    return (event) => {
      const { name, value } = event.target;
      if (name === "password" ? !value : !value.trim()) {
        return;
      }

      const fieldError = getFieldError(name, value, isSignupForm);
      setErrors((current) => {
        if (!fieldError) {
          if (!current[name]) return current;
          const next = { ...current };
          delete next[name];
          return next;
        }
        return { ...current, [name]: fieldError };
      });
    };
  }

  const handleLoginChange = createChangeHandler(
    setLoginValues,
    setLoginErrors,
    setLoginFormError,
  );
  const handleSignupChange = createChangeHandler(
    setSignupValues,
    setSignupErrors,
    setSignupFormError,
  );
  const handleLoginBlur = createBlurHandler(false, setLoginErrors);
  const handleSignupBlur = createBlurHandler(true, setSignupErrors);

  function handleLogin(event) {
    event.preventDefault();
    setLoginFormError("");

    const nextErrors = {};
    for (const field of ["email", "password"]) {
      const error = getFieldError(field, loginValues[field], false);
      if (error) nextErrors[field] = error;
    }

    setLoginErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(loginFormRef.current);
      return;
    }

    try {
      const result = loginAccount({
        email: loginValues.email.trim().toLowerCase(),
        password: loginValues.password,
      });

      if (result.status === "not-found") {
        const message = "No account was found with this email.";
        setLoginErrors({ email: message });
        toast.error(message, {
          description: "Please check your email or sign up for an account.",
        });
        focusFirstInvalid(loginFormRef.current);
        return;
      }

      if (result.status === "invalid-password") {
        const message = "Your password is incorrect.";
        setLoginErrors({ password: message });
        toast.error(message, {
          description: "Please try another password or email.",
        });
        focusFirstInvalid(loginFormRef.current);
        return;
      }

      window.location.assign("/");
    } catch (storageError) {
      console.error("Failed to log in:", storageError);
      setLoginFormError("Unable to log in right now. Please try again.");
    }
  }

  function handleSignup(event) {
    event.preventDefault();
    setSignupFormError("");

    const nextErrors = {};
    for (const field of ["fullName", "username", "email", "password"]) {
      const error = getFieldError(field, signupValues[field], true);
      if (error) nextErrors[field] = error;
    }

    setSignupErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(signupFormRef.current);
      return;
    }

    try {
      const result = registerAccount({
        fullName: signupValues.fullName.trim(),
        username: signupValues.username.trim(),
        email: signupValues.email.trim().toLowerCase(),
        password: signupValues.password,
      });

      if (result.status === "duplicate") {
        setSignupErrors(result.errors);
        focusFirstInvalid(signupFormRef.current);
        return;
      }

      if (onNavigate) {
        onNavigate("/signup/success");
      } else {
        window.location.assign("/signup/success");
      }
    } catch (storageError) {
      console.error("Failed to register account:", storageError);
      setSignupFormError("Unable to save your account. Please try again.");
    }
  }

  if (mode === "success") {
    return <AuthSuccessPage onNavigate={onNavigate} />;
  }

  return (
    <main className="auth-page">
      <div className="doodle-wrapper">
        <input
          type="checkbox"
          id="doodle-flip"
          className="doodle-toggle"
          checked={isSignup}
          onChange={(event) => handleModeToggle(event.target.checked)}
          aria-label="Toggle Login and Sign up"
        />

        <div className="doodle-header">
          <button
            type="button"
            className="doodle-mode-text doodle-login-text"
            aria-pressed={!isSignup}
            onClick={() => handleModeToggle(false)}
          >
            Log in
          </button>
          <label
            className="doodle-switch-label"
            htmlFor="doodle-flip"
            tabIndex={0}
            onKeyDown={handleSwitchKeyDown}
          >
            <span className="doodle-switch-handle" />
          </label>
          <button
            type="button"
            className="doodle-mode-text doodle-signup-text"
            aria-pressed={isSignup}
            onClick={() => handleModeToggle(true)}
          >
            Sign up
          </button>
        </div>

        <div className="doodle-card-scene">
          <DoodleDecorations />

          <div className="doodle-card-inner">
            <div className="doodle-card-front" inert={isSignup}>
              <h1 className="doodle-title">Log in</h1>
              <form
                ref={loginFormRef}
                className="doodle-form"
                noValidate
                onSubmit={handleLogin}
              >
                <DoodleField
                  id="login-email"
                  name="email"
                  label="Email"
                  type="email"
                  placeholder="Email"
                  value={loginValues.email}
                  error={loginErrors.email}
                  autoComplete="email"
                  onChange={handleLoginChange}
                  onBlur={handleLoginBlur}
                />
                <DoodleField
                  id="login-password"
                  name="password"
                  label="Password"
                  type={showLoginPassword ? "text" : "password"}
                  placeholder="Password"
                  value={loginValues.password}
                  error={loginErrors.password}
                  autoComplete="current-password"
                  onChange={handleLoginChange}
                  onBlur={handleLoginBlur}
                  endAction={
                    <PasswordToggle
                      shown={showLoginPassword}
                      className="doodle-password-toggle"
                      onClick={() => setShowLoginPassword((current) => !current)}
                    />
                  }
                />
                {loginFormError && (
                  <p className="doodle-form-error" role="alert">
                    <AlertCircle
                      size={14}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{loginFormError}</span>
                  </p>
                )}
                <button className="doodle-btn" type="submit">
                  Log in
                </button>
              </form>
              <p className="doodle-switch-prompt">
                <span>Don&apos;t have an account?</span>
                <button
                  type="button"
                  className="doodle-switch-link"
                  onClick={() => handleModeToggle(true)}
                >
                  Sign up
                </button>
              </p>
            </div>

            <div className="doodle-card-back" inert={!isSignup}>
              <h1 className="doodle-title doodle-title-alt">Sign up</h1>
              <form
                ref={signupFormRef}
                className="doodle-form"
                noValidate
                onSubmit={handleSignup}
              >
                <DoodleField
                  id="signup-fullName"
                  name="fullName"
                  label="Name"
                  type="text"
                  placeholder="Full name"
                  value={signupValues.fullName}
                  error={signupErrors.fullName}
                  autoComplete="name"
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                />
                <DoodleField
                  id="signup-username"
                  name="username"
                  label="Username"
                  type="text"
                  placeholder="Username"
                  value={signupValues.username}
                  error={signupErrors.username}
                  autoComplete="username"
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                />
                <DoodleField
                  id="signup-email"
                  name="email"
                  label="Email"
                  type="email"
                  placeholder="Email"
                  value={signupValues.email}
                  error={signupErrors.email}
                  autoComplete="email"
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                />
                <DoodleField
                  id="signup-password"
                  name="password"
                  label="Password"
                  type={showSignupPassword ? "text" : "password"}
                  placeholder="Password"
                  value={signupValues.password}
                  error={signupErrors.password}
                  hint="At least 6 characters"
                  autoComplete="new-password"
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  endAction={
                    <PasswordToggle
                      shown={showSignupPassword}
                      className="doodle-password-toggle"
                      onClick={() =>
                        setShowSignupPassword((current) => !current)
                      }
                    />
                  }
                />
                {signupFormError && (
                  <p className="doodle-form-error" role="alert">
                    <AlertCircle
                      size={14}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{signupFormError}</span>
                  </p>
                )}
                <button className="doodle-btn doodle-btn-alt" type="submit">
                  Sign up
                </button>
              </form>
              <p className="doodle-switch-prompt">
                <span>Already have an account?</span>
                <button
                  type="button"
                  className="doodle-switch-link"
                  onClick={() => handleModeToggle(false)}
                >
                  Log in
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default AuthPage;
