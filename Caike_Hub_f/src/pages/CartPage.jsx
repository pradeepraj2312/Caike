import { useEffect, useMemo, useState } from "react";
import { useApp } from "../hooks/useApp";
import { cartService } from "../services/cartService";
import { orderService } from "../services/orderService";
import { formatCurrency } from "../utils/format";
import "../styles/CartPage.css";

export function CartPage() {
  const { token, notify, setCartCount } = useApp();
  const [cart, setCart] = useState({ items: [] });
  const [address, setAddress] = useState("");
  const [paymentProvider, setPaymentProvider] = useState("cod");
  const [loading, setLoading] = useState(true);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await cartService.get(token);
        setCart(data.cart || { items: [] });
        setOrderPlaced(false);
        const count = (data.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(count);
      } catch (error) {
        notify(error.message, "error");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [notify, setCartCount, token]);

  const total = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0),
    [cart.items]
  );

  async function removeItem(cakeId) {
    try {
      const data = await cartService.remove(cakeId, token);
      setCart(data.cart || { items: [] });
      const count = (data.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
      notify("Removed from cart", "info");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  async function updateQuantity(item, nextQuantity) {
    const cakeId = item.cake?._id || item.cake;

    try {
      if (nextQuantity <= 0) {
        await removeItem(cakeId);
        return;
      }

      await cartService.remove(cakeId, token);
      const data = await cartService.add(
        {
          cakeId,
          quantity: nextQuantity,
          customization: item.customization || "",
        },
        token
      );

      setCart(data.cart || { items: [] });
      const count = (data.cart?.items || []).reduce((sum, cartItem) => sum + cartItem.quantity, 0);
      setCartCount(count);
      notify("Cart quantity updated", "success");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  async function checkout() {
    try {
      const data = await orderService.checkout({ paymentProvider, address }, token);
      setCart({ items: [] });
      setOrderPlaced(true);
      setCartCount(0);
      notify(`Order placed: ${data.order._id}`, "success");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <div className="stack-lg">
      <h1>Cart & Checkout</h1>
      <section className="checkout-journey panel">
        <div className="journey-track">
          {[
            ["ingredients", "Ingredients"],
            ["oven", "Oven"],
            ["delivery", "Delivery"],
          ].map(([key, label], index) => {
            const hasItems = cart.items.length > 0;
            const hasAddress = Boolean(address.trim());
            const activeStep = orderPlaced ? 3 : hasAddress ? 2 : hasItems ? 1 : 0;
            const done = index + 1 <= activeStep;

            return (
              <div key={key} className={`journey-node ${done ? "done" : ""}`}>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
        {orderPlaced ? (
          <div className="celebration-pop" role="status" aria-live="polite">
            <p>Your cake is on the way. Celebration mode unlocked.</p>
            <span className="confetti confetti-1" aria-hidden="true" />
            <span className="confetti confetti-2" aria-hidden="true" />
            <span className="confetti confetti-3" aria-hidden="true" />
          </div>
        ) : null}
      </section>
      {loading ? <p>Loading cart...</p> : null}
      <div className="stack">
        {cart.items.map((item) => {
          const cake = item.cake || {};
          const imgSrc = typeof cake === "object" ? cake.imageUrl : null;
          const name = typeof cake === "object" ? cake.name : "Cake";
          const desc = typeof cake === "object" ? cake.description : "";
          const cakeId = cake._id || item.cake;
          return (
            <article key={cakeId} className="cart-item">
              {imgSrc ? (
                <img src={imgSrc} alt={name} className="cart-item-img" />
              ) : (
                <div className="cart-item-img no-img">🎂</div>
              )}
              <div className="cart-item-info">
                <h4>{name}</h4>
                {desc ? <p className="cart-item-desc">{desc}</p> : null}
                <p>{formatCurrency(item.priceSnapshot)} / pc &nbsp;·&nbsp; {item.quantity} pc{item.quantity !== 1 ? "s" : ""} &nbsp;= <strong>{formatCurrency(item.priceSnapshot * item.quantity)}</strong></p>
              </div>
              <div className="row-actions">
                <button
                  className="btn ghost"
                  type="button"
                  onClick={() => updateQuantity(item, item.quantity - 1)}
                >
                  −
                </button>
                <span className="qty-display">{item.quantity}</span>
                <button className="btn ghost" type="button" onClick={() => updateQuantity(item, item.quantity + 1)}>
                  +
                </button>
                <button className="btn ghost" type="button" onClick={() => removeItem(cakeId)}>
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="panel stack">
        <h3>Checkout</h3>
        <p>Total {formatCurrency(total)}</p>
        <label>
          Delivery address
          <textarea
            rows="3"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="House number, street, city, pin"
          />
        </label>
        <label>
          Payment provider
          <select
            value={paymentProvider}
            onChange={(event) => setPaymentProvider(event.target.value)}
          >
            <option value="cod">Cash on delivery</option>
            <option value="stripe">Stripe</option>
            <option value="razorpay">Razorpay</option>
          </select>
        </label>
        <button className="btn" type="button" onClick={checkout}>
          Place order
        </button>
      </section>
    </div>
  );
}
