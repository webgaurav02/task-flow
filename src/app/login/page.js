"use client";

import { useState } from "react";
import Link from "next/link";
import { useLogin } from "@/hooks/useAuth";
import ThemeToggle from "@/components/ThemeToggle";

export default function LoginPage() {
  const login = useLogin();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  const setField = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!values.email.trim()) next.email = "Email is required";
    if (!values.password) next.password = "Password is required";
    setErrors(next);
    if (Object.keys(next).length) return;
    setServerError(null);
    login.mutate(values, { onError: (err) => setServerError(err.message) });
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
              <h1>Welcome back</h1>
              <p>Sign in to your TaskFlow workspace</p>
            </div>
          </div>

          <form className="auth-form" onSubmit={submit}>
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
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {errors.password && <span className="field-err">{errors.password}</span>}
            </div>
            {serverError && <span className="field-err">{serverError}</span>}
            <button className="btn btn-primary btn-block" type="submit" disabled={login.isPending}>
              {login.isPending ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="auth-alt">
            Don’t have an account? <Link href="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
