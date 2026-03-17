import { useEffect, useMemo, useState } from "react";
import { useApp } from "../hooks/useApp";
import { cakeService } from "../services/cakeService";
import { cartService } from "../services/cartService";
import { reviewService } from "../services/reviewService";
import "../styles/CatalogPage.css";
import { CatalogFilters } from "../components/catalog/CatalogFilters";
import { CakeCard } from "../components/catalog/CakeCard";

export function CatalogPage() {
  const { token, notify, setCartCount } = useApp();
  const [cakes, setCakes] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "all",
    maxPrice: 0,
    minRating: 0,
  });

  useEffect(() => {
    async function load() {
      try {
        const data = await cakeService.list();
        const list = data.cakes || [];
        setCakes(list);

        const entries = await Promise.all(
          list.map(async (cake) => {
            try {
              const summary = await reviewService.listForCake(cake._id);
              return [cake._id, summary.averageRating || 0];
            } catch {
              return [cake._id, 0];
            }
          })
        );

        setRatings(Object.fromEntries(entries));
      } catch (error) {
        notify(error.message, "error");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [notify]);

  const filteredCakes = useMemo(() => {
    return cakes.filter((cake) => {
      const categoryOk =
        filters.category === "all" ||
        (cake.description || "").toLowerCase().includes(filters.category.toLowerCase());
      const priceOk = !filters.maxPrice || cake.price <= filters.maxPrice;
      const ratingOk = (ratings[cake._id] || 0) >= filters.minRating;
      return categoryOk && priceOk && ratingOk;
    });
  }, [cakes, filters, ratings]);

  async function addToCart(cakeId) {
    if (!token) {
      notify("Please login to add items to cart", "warning");
      return;
    }

    try {
      const data = await cartService.add({ cakeId, quantity: 1 }, token);
      const count = (data.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
      notify("Added to cart", "success");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <div className="stack-lg">
      <h1>Catalog</h1>
      <CatalogFilters filters={filters} onChange={setFilters} />
      {loading ? <p>Loading cakes...</p> : null}
      <section className="catalog-grid">
        {filteredCakes.map((cake) => (
          <CakeCard key={cake._id} cake={cake} rating={ratings[cake._id]} onAdd={addToCart} />
        ))}
      </section>
      {!loading && !filteredCakes.length ? <p>No cakes match your filters.</p> : null}
    </div>
  );
}
