import { useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";
import { aiService } from "../services/aiService";
import { cartService } from "../services/cartService";
import { cakeService } from "../services/cakeService";
import "../styles/CustomizationPage.css";

export function CustomizationPage() {
  const { token, notify, setCartCount } = useApp();
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [design, setDesign] = useState("");
  const [cakes, setCakes] = useState([]);
  const [selectedCakeId, setSelectedCakeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [toppings, setToppings] = useState([]);

  const toppingOptions = ["sprinkles", "berries", "choco-chips", "flowers", "candy"];

  function persistDesign(text) {
    const current = JSON.parse(localStorage.getItem("caike_saved_designs") || "[]");
    const next = [{ id: Date.now(), design: text }, ...current].slice(0, 8);
    localStorage.setItem("caike_saved_designs", JSON.stringify(next));
  }

  useEffect(() => {
    async function loadCakes() {
      try {
        const data = await cakeService.list();
        const cakeList = data.cakes || [];
        setCakes(cakeList);
        if (cakeList.length) {
          setSelectedCakeId(cakeList[0]._id);
        }
      } catch (error) {
        notify(error.message, "error");
      }
    }

    loadCakes();
  }, [notify]);

  async function generateFromPrompt() {
    setLoading(true);
    try {
      const enrichedPrompt = toppings.length
        ? `${prompt}. Include toppings: ${toppings.join(", ")}.`
        : prompt;
      const data = await aiService.generateWithPrompt(enrichedPrompt, token);
      const generated = data.design?.generatedDesign || "No design returned";
      setDesign(generated);
      persistDesign(generated);
      notify("AI design created from prompt", "success");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function generateFromImage() {
    if (!file) {
      notify("Choose an image first", "warning");
      return;
    }

    setLoading(true);
    try {
      const data = await aiService.generateWithImage(file, token);
      const generated = data.design?.generatedDesign || "No design returned";
      setDesign(generated);
      persistDesign(generated);
      notify("AI design created from image", "success");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function addDesignToCart() {
    if (!selectedCakeId) {
      notify("Choose a cake to attach this design", "warning");
      return;
    }

    try {
      const data = await cartService.add(
        {
          cakeId: selectedCakeId,
          quantity: 1,
          customization: `${design.slice(0, 150)}${toppings.length ? ` | Toppings: ${toppings.join(", ")}` : ""}`,
        },
        token
      );
      const count = (data.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
      notify("Generated design added to cart", "success");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <div className="stack-lg custom-wrap">
      <h1>AI Customization</h1>
      <section className="grid-two">
        <article className="panel stack">
          <h3>Prompt to design</h3>
          <textarea
            rows="5"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Two-tier mango cake with watercolor floral style"
          />
          <div className="topping-cloud" aria-label="Decoration options">
            {toppingOptions.map((item) => {
              const selected = toppings.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  className={`topping-chip ${selected ? "selected" : ""}`}
                  onClick={() => {
                    setToppings((prev) =>
                      prev.includes(item) ? prev.filter((entry) => entry !== item) : [...prev, item]
                    );
                  }}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <button className="btn" type="button" onClick={generateFromPrompt} disabled={loading}>
            {loading ? "Mixing ideas..." : "Generate from prompt"}
          </button>
        </article>

        <article className="panel stack">
          <h3>Image to design</h3>
          <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0])} />
          <button className="btn" type="button" onClick={generateFromImage} disabled={loading}>
            {loading ? "Analyzing image..." : "Generate from image"}
          </button>
        </article>
      </section>

      <section className="panel stack">
        <h3>Preview</h3>
        {loading ? <div className="cupcake-loader">cupcake loader</div> : null}
        <pre className="preview-box">{design || "Generated cake design appears here"}</pre>
        <label>
          Select cake
          <select value={selectedCakeId} onChange={(event) => setSelectedCakeId(event.target.value)}>
            {cakes.map((cake) => (
              <option key={cake._id} value={cake._id}>
                {cake.name}
              </option>
            ))}
          </select>
        </label>
        <button className="btn ghost" type="button" onClick={addDesignToCart} disabled={!design}>
          Add generated design to cart
        </button>
      </section>
    </div>
  );
}
