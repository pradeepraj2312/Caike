import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { authService } from "../services/authService";
import "../styles/AuthPage.css";

export function SignupPage() {
  const navigate = useNavigate();
  const { login, notify } = useApp();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "customer",
  });

  async function submit(event) {
    event.preventDefault();

    if (!form.name || !form.email || !form.password) {
      notify("Name, email and password are required", "warning");
      return;
    }

    if (form.password.length < 6) {
      notify("Password should be at least 6 characters", "warning");
      return;
    }

    try {
      const data = await authService.register(form);
      login({ token: data.token, user: data.user });
      notify("Account created", "success");
      navigate("/");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <div className="auth-wrap">
      <form className="panel stack" onSubmit={submit}>
        <h1>Sign up</h1>
        <label>
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </label>
        <label>
          Account role
          <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <button className="btn" type="submit">
          Create account
        </button>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
