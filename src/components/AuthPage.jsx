import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { loginAccount, registerAccount } from "../lib/auth";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthField({
  id,
  label,
  type = "text",
  placeholder,
  value,
  error,
  autoComplete,
  onChange,
}) {
  return (
    <div className="auth-field">
      <label className="auth-label" htmlFor={id}>
        {label}
      </label>
      <input
        className="auth-input"
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={onChange}
      />
      {error && (
        <p className="auth-field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function AuthSuccessPage() {
  return (
    <main className="auth-page">
      <section className="auth-card auth-success-card">
        <span className="auth-success-icon" aria-hidden="true">
          <Check />
        </span>
        <h1 className="auth-title">Registration success</h1>
        <a className="button button-dark auth-submit" href="/login">
          Continue
        </a>
      </section>
    </main>
  );
}

function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const [values, setValues] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => {
      if (!currentErrors[name]) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[name];
      return nextErrors;
    });
    setFormError("");
  }

  function validateForm() {
    const nextErrors = {};
    const email = values.email.trim();

    if (isSignup && !values.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (isSignup && !values.username.trim()) {
      nextErrors.username = "Please enter a username.";
    }

    if (!email) {
      nextErrors.email = "Please enter your email.";
    } else if (!emailPattern.test(email)) {
      nextErrors.email = "Email must be a valid email.";
    }

    if (!values.password) {
      nextErrors.password = "Please enter your password.";
    } else if (isSignup && values.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    return nextErrors;
  }

  function handleSignup(event) {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      const result = registerAccount({
        fullName: values.fullName.trim(),
        username: values.username.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (result.status === "duplicate") {
        setErrors(result.errors);
        return;
      }

      window.location.assign("/signup/success");
    } catch (storageError) {
      console.error("Failed to register account:", storageError);
      setFormError("Unable to save your account. Please try again.");
    }
  }

  function handleLogin(event) {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      const result = loginAccount({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (result.status === "not-found") {
        const message = "No account was found with this email.";
        setErrors({ email: message });
        toast.error(message, {
          description: "Please check your email or sign up for an account.",
        });
        return;
      }

      if (result.status === "invalid-password") {
        const message = "Your password is incorrect.";
        setErrors({ password: message });
        toast.error(message, {
          description: "Please try another password or email.",
        });
        return;
      }

      window.location.assign("/");
    } catch (storageError) {
      console.error("Failed to log in:", storageError);
      setFormError("Unable to log in right now. Please try again.");
    }
  }

  if (mode === "success") {
    return <AuthSuccessPage />;
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1 className="auth-title">{isSignup ? "Sign up" : "Log in"}</h1>
        <form
          className="auth-form"
          noValidate
          onSubmit={isSignup ? handleSignup : handleLogin}
        >
          {isSignup && (
            <>
              <AuthField
                id="fullName"
                label="Name"
                placeholder="Full name"
                value={values.fullName}
                error={errors.fullName}
                autoComplete="name"
                onChange={handleChange}
              />
              <AuthField
                id="username"
                label="Username"
                placeholder="Username"
                value={values.username}
                error={errors.username}
                autoComplete="username"
                onChange={handleChange}
              />
            </>
          )}
          <AuthField
            id="email"
            label="Email"
            type="email"
            placeholder="Email"
            value={values.email}
            error={errors.email}
            autoComplete="email"
            onChange={handleChange}
          />
          <AuthField
            id="password"
            label="Password"
            type="password"
            placeholder="Password"
            value={values.password}
            error={errors.password}
            autoComplete={isSignup ? "new-password" : "current-password"}
            onChange={handleChange}
          />
          {formError && (
            <p className="auth-form-error" role="alert">
              {formError}
            </p>
          )}
          <button className="button button-dark auth-submit" type="submit">
            {isSignup ? "Sign up" : "Log in"}
          </button>
        </form>
        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <a href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Log in" : "Sign up"}
          </a>
        </p>
      </section>
    </main>
  );
}

export default AuthPage;
