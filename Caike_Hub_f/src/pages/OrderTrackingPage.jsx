import { useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";
import { orderService } from "../services/orderService";
import { StatusProgress } from "../components/tracking/StatusProgress";
import { formatCurrency } from "../utils/format";
import "../styles/OrderTrackingPage.css";
import "../styles/CartPage.css";

export function OrderTrackingPage() {
  const { token, notify } = useApp();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let intervalId;

    async function load() {
      try {
        const data = await orderService.history(token);
        const incomingOrders = data.orders || [];

        setOrders((prevOrders) => {
          const previousStatusMap = Object.fromEntries(prevOrders.map((item) => [item._id, item.status]));

          incomingOrders.forEach((item) => {
            if (previousStatusMap[item._id] && previousStatusMap[item._id] !== item.status) {
              notify(`Order ${item._id.slice(-6)} moved to ${item.status}`, "info");
            }
          });

          return incomingOrders;
        });
      } catch (error) {
        notify(error.message, "error");
      }
    }

    load();
    intervalId = setInterval(load, 20000);

    return () => clearInterval(intervalId);
  }, [notify, token]);

  return (
    <div className="stack-lg">
      <h1>Order History</h1>
      {orders.map((order) => (
        <article key={order._id} className="panel stack">
          <div className="order-header">
            <div>
              <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
              <span className="order-date">{new Date(order.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
            <div className="order-header-right">
              <span className={`order-status-badge status-${order.status}`}>{order.status}</span>
              <span className="order-total">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>

          <div className="order-items-list">
            {(order.items || []).map((item, idx) => {
              const cake = item.cake || {};
              const imgSrc = typeof cake === "object" ? cake.imageUrl : null;
              const name = typeof cake === "object" ? cake.name : "Cake";
              const desc = typeof cake === "object" ? cake.description : "";
              return (
                <div key={item._id || idx} className="order-item-row">
                  {imgSrc ? (
                    <img src={imgSrc} alt={name} className="order-item-img" />
                  ) : (
                    <div className="order-item-img no-img">🎂</div>
                  )}
                  <div className="order-item-info">
                    <strong>{name}</strong>
                    {desc ? <p className="cart-item-desc">{desc}</p> : null}
                    <p>{item.quantity} pc{item.quantity !== 1 ? "s" : ""} &nbsp;×&nbsp; {formatCurrency(item.priceSnapshot)}</p>
                  </div>
                  <span className="order-item-subtotal">{formatCurrency(item.priceSnapshot * item.quantity)}</span>
                </div>
              );
            })}
          </div>

          <StatusProgress status={order.status} />
        </article>
      ))}
      {!orders.length ? <p>No orders yet.</p> : null}
    </div>
  );
}
