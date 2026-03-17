import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { NotificationTray } from "../common/NotificationTray";
import { useApp } from "../../hooks/useApp";
import { cartService } from "../../services/cartService";

export function AppLayout() {
  const { token, setCartCount } = useApp();

  useEffect(() => {
    async function syncCart() {
      if (!token) {
        setCartCount(0);
        return;
      }

      try {
        const data = await cartService.get(token);
        const count = (data.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(count);
      } catch {
        setCartCount(0);
      }
    }

    syncCart();
  }, [setCartCount, token]);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-shell">
        <Outlet />
      </main>
      <Footer />
      <NotificationTray />
    </div>
  );
}
