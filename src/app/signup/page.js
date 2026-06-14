"use client";

import { useState } from "react";
import Link from "next/link";
import { useSignup } from "@/hooks/useAuth";
import ThemeToggle from "@/components/ThemeToggle";

export default function SignupPage() {
  const signup = useSignup();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  const setField = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = "Name is required";
    if (!values.email.trim()) next.email = "Email is required";
    if (!values.password) next.password = "Password is required";
    else if (values.password.length < 6) next.password = "Password must be at least 6 characters";
    setErrors(next);
    if (Object.keys(next).length) return;
    setServerError(null);
    signup.mutate(values, { onError: (err) => setServerError(err.message) });
  };

  return (
    <div className="auth-wrap">
      <div className="auth-top">
        <ThemeToggle />
      </div>
      <div className="auth-center">
        <div className="auth-card">
          <div className="auth-head">
            <div className="brand-mark" style={{ width: 42, height: 42, borderRadius: 10 }} />
            <div>
              <h1>Create your account</h1>
              <p>Start organizing your work with TaskFlow</p>
            </div>
          </div>

          <form className="auth-form" onSubmit={submit}>
            <div className="field">
              <span className="mono-label">Name</span>
              <input
                className={`input ${errors.name ? "err" : ""}`}
                value={values.name}
                onChange={setField("name")}
                placeholder="Jane Doe"
                autoComplete="name"
              />
              {errors.name && <span className="field-err">{errors.name}</span>}
            </div>
            <div className="field">
              <span className="mono-label">Email</span>
              <input
                className={`input ${errors.email ? "err" : ""}`}
                type="email"
                value={values.email}
                onChange={setField("email")}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <span className="field-err">{errors.email}</span>}
            </div>
            <div className="field">
              <span className="mono-label">Password</span>
              <input
                className={`input ${errors.password ? "err" : ""}`}
                type="password"
                value={values.password}
                onChange={setField("password")}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
              {errors.password && <span className="field-err">{errors.password}</span>}
            </div>
            {serverError && <span className="field-err">{serverError}</span>}
            <button className="btn btn-primary btn-block" type="submit" disabled={signup.isPending}>
              {signup.isPending ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="auth-alt">
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
