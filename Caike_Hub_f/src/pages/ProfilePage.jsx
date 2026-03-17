import { useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";
import { authService } from "../services/authService";
import { orderService } from "../services/orderService";
import "../styles/ProfilePage.css";
import "../styles/CartPage.css";
import "../styles/CustomizationPage.css";

export function ProfilePage() {
  const { token, user, login, notify } = useApp();
  const [orders, setOrders] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "" });

  useEffect(() => {
    async function load() {
      try {
        const [meData, orderData] = await Promise.all([
          authService.me(token),
          orderService.history(token),
        ]);
        login({ token, user: meData.user });
        setForm({ name: meData.user?.name || "", phone: meData.user?.phone || "" });
        setOrders(orderData.orders || []);
        setSavedDesigns(JSON.parse(localStorage.getItem("caike_saved_designs") || "[]"));
      } catch (error) {
        notify(error.message, "error");
      }
    }

    load();
  }, [login, notify, token]);

  return (
    <div className="stack-lg">
      <h1>Profile</h1>
      <section className="panel stack">
        <h3>Account details</h3>
        <label>
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        </label>
        <p>Email: {user?.email}</p>
        <p>Role: {user?.role}</p>
        <button
          className="btn"
          type="button"
          onClick={() => {
            login({ token, user: { ...user, ...form } });
            notify("Profile updated locally", "success");
          }}
        >
          Save account details
        </button>
      </section>

      <section className="panel stack">
        <h3>Past orders</h3>
        {orders.map((order) => (
          <article key={order._id} className="cart-item">
            <span>{order._id}</span>
            <span>{order.status}</span>
          </article>
        ))}
        {!orders.length ? <p>No previous orders.</p> : null}
      </section>

      <section className="panel stack">
        <h3>Saved AI designs</h3>
        {savedDesigns.map((item) => (
          <pre key={item.id} className="preview-box">
            {item.design}
          </pre>
        ))}
        {!savedDesigns.length ? <p>No saved designs yet.</p> : null}
      </section>
    </div>
  );
}
