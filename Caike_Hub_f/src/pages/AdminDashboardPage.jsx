import { useCallback, useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";
import { adminService } from "../services/adminService";
import { cakeService } from "../services/cakeService";
import { orderService } from "../services/orderService";
import { formatCurrency } from "../utils/format";
import "../styles/AdminDashboardPage.css";

export function AdminDashboardPage() {
  const { token, notify } = useApp();
  const [tab, setTab] = useState("cakes");
  const [cakes, setCakes] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cakeForm, setCakeForm] = useState({ name: "", description: "", price: 0, imageUrl: "" });

  const loadAll = useCallback(async () => {
    try {
      const [cakeData, userData, orderData] = await Promise.all([
        cakeService.list(),
        adminService.users(token),
        orderService.listAll(token),
      ]);
      setCakes(cakeData.cakes || []);
      setUsers(userData.users || []);
      setOrders(orderData.orders || []);
    } catch (error) {
      notify(error.message, "error");
    }
  }, [notify, token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, [loadAll]);

  async function createCake() {
    try {
      await cakeService.create({ ...cakeForm, price: Number(cakeForm.price) }, token);
      setCakeForm({ name: "", description: "", price: 0, imageUrl: "" });
      notify("Cake created", "success");
      loadAll();
    } catch (error) {
      notify(error.message, "error");
    }
  }

  async function updateRole(userId, role) {
    try {
      await adminService.setRole(userId, role, token);
      notify("User role updated", "success");
      loadAll();
    } catch (error) {
      notify(error.message, "error");
    }
  }

  async function setStatus(orderId, status) {
    try {
      await orderService.updateStatus(orderId, status, token);
      notify("Order status updated", "success");
      loadAll();
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <div className="stack-lg admin-dashboard">
      <h1>Admin Dashboard</h1>
      <div className="row-actions admin-tab-bar">
        {[
          ["cakes", "Cakes"],
          ["users", "Users"],
          ["orders", "Orders"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={`btn ${tab === key ? "" : "ghost"}`}
            type="button"
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "cakes" ? (
        <section className="panel stack">
          <h3>Manage cakes</h3>
          <div className="grid-two">
            <input
              placeholder="Cake name"
              value={cakeForm.name}
              onChange={(event) => setCakeForm({ ...cakeForm, name: event.target.value })}
            />
            <input
              placeholder="Price"
              type="number"
              value={cakeForm.price}
              onChange={(event) => setCakeForm({ ...cakeForm, price: event.target.value })}
            />
            <input
              placeholder="Image URL"
              value={cakeForm.imageUrl}
              onChange={(event) => setCakeForm({ ...cakeForm, imageUrl: event.target.value })}
            />
            <input
              placeholder="Description"
              value={cakeForm.description}
              onChange={(event) => setCakeForm({ ...cakeForm, description: event.target.value })}
            />
          </div>
          <button className="btn" type="button" onClick={createCake}>
            Create cake
          </button>
          {cakes.map((cake) => (
            <article key={cake._id} className="cart-item">
              <span>{cake.name}</span>
              <button
                className="btn ghost"
                type="button"
                onClick={async () => {
                  await cakeService.remove(cake._id, token);
                  loadAll();
                }}
              >
                Disable
              </button>
            </article>
          ))}
        </section>
      ) : null}

      {tab === "users" ? (
        <section className="panel stack">
          <h3>Manage users</h3>
          {users.map((item) => (
            <article key={item._id} className="cart-item">
              <span>
                {item.name} ({item.email})
              </span>
              <div className="row-actions">
                <button className="btn ghost" type="button" onClick={() => updateRole(item._id, "customer")}>
                  Customer
                </button>
                <button className="btn" type="button" onClick={() => updateRole(item._id, "admin")}>
                  Admin
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {tab === "orders" ? (
        <section className="panel stack">
          <h3>Manage orders</h3>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Cake image</th>
                  <th>Cake</th>
                  <th>Address</th>
                  <th>Unit price</th>
                  <th>Qty</th>
                  <th>Line total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.flatMap((order) =>
                  (order.items || []).map((item, index) => {
                    const cake = item.cake || {};
                    const imageUrl = typeof cake === "object" ? cake.imageUrl : "";
                    const name = typeof cake === "object" ? cake.name : "Cake";
                    const qty = Number(item.quantity) || 0;
                    const unitPrice = Number(item.priceSnapshot) || 0;
                    return (
                      <tr key={`${order._id}-${index}`}>
                        <td>#{String(order._id).slice(-8).toUpperCase()}</td>
                        <td>
                          {imageUrl ? (
                            <img src={imageUrl} alt={name} className="admin-cake-thumb" />
                          ) : (
                            <div className="admin-cake-thumb admin-cake-thumb-empty">No image</div>
                          )}
                        </td>
                        <td>{name}</td>
                        <td className="admin-address">{order.address || "N/A"}</td>
                        <td>{formatCurrency(unitPrice)}</td>
                        <td>{qty}</td>
                        <td>{formatCurrency(unitPrice * qty)}</td>
                        <td>
                          <span className={`admin-status-chip ${order.status}`}>{order.status}</span>
                        </td>
                        <td>
                          <div className="row-actions admin-row-actions">
                            <button className="btn ghost" type="button" onClick={() => setStatus(order._id, "placed")}>
                              placed
                            </button>
                            <button className="btn ghost" type="button" onClick={() => setStatus(order._id, "baking")}>
                              baking
                            </button>
                            <button className="btn" type="button" onClick={() => setStatus(order._id, "delivered")}>
                              delivered
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
