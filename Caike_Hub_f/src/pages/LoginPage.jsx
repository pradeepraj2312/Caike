import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { authService } from "../services/authService";
import "../styles/AuthPage.css";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, notify } = useApp();
  const [form, setForm] = useState({ email: "", password: "" });

  async function submit(event) {
    event.preventDefault();
    try {
      if (!form.email || !form.password) {
        notify("Email and password are required", "warning");
        return;
      }
      const data = await authService.login(form);
      login({ token: data.token, user: data.user });
      notify("Login successful", "success");
      navigate("/");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <div className="auth-wrap">
      <form className="panel stack" onSubmit={submit}>
        <h1>Login</h1>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </label>
        <button className="btn" type="submit">
          Login
        </button>
        <p>
          New user? <Link to="/signup">Create account</Link>
        </p>
      </form>
    </div>
  );
}
