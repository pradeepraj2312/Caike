import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  LuCakeSlice,
  LuHouse,
  LuLogIn,
  LuLogOut,
  LuShield,
  LuShoppingCart,
  LuUserPlus,
  LuUserRound,
  LuWandSparkles,
} from "react-icons/lu";
import { useApp } from "../../hooks/useApp";

const links = [
  { to: "/", label: "Home", icon: LuHouse },
  { to: "/catalog", label: "Catalog", icon: LuCakeSlice },
  { to: "/customization", label: "Customization", icon: LuWandSparkles },
  { to: "/cart", label: "Cart", icon: LuShoppingCart },
  { to: "/profile", label: "Profile", icon: LuUserRound },
  { to: "/admin", label: "Admin Dashboard", icon: LuShield, adminOnly: true },
];

export function Navbar() {
  const { token, user, logout, cartCount } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="nav-wrap">
      <div
        className="brand"
        role="button"
        tabIndex={0}
        onClick={() => {
          navigate("/");
          closeMenu();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            navigate("/");
            closeMenu();
          }
        }}
      >
        Caike Hub
      </div>
      <button
        type="button"
        className="menu-toggle"
        aria-expanded={menuOpen}
        aria-controls="primary-nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? "Close" : "Menu"}
      </button>
      <nav id="primary-nav" className={`nav-links ${menuOpen ? "open" : ""}`}>
        {links
          .filter((item) => (item.adminOnly ? user?.role === "admin" : true))
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="nav-link"
                onClick={closeMenu}
              >
                <span className="nav-icon" aria-hidden="true">
                  <Icon />
                </span>
                {item.label}
              </NavLink>
            );
          })}
      </nav>
      <div className={`nav-actions ${menuOpen ? "open" : ""}`}>
        <NavLink to="/cart" className="nav-link nav-cart-link" onClick={closeMenu}>
          <span className="nav-icon" aria-hidden="true">
            <LuShoppingCart />
          </span>
          Cart {cartCount}
        </NavLink>
        {!token ? (
          <>
            <p className="auth-state">You are logged out</p>
            <NavLink className="btn ghost" to="/login" onClick={closeMenu}>
              <span className="nav-icon nav-icon-inline" aria-hidden="true">
                <LuLogIn />
              </span>
              Login
            </NavLink>
            <NavLink className="btn" to="/signup" onClick={closeMenu}>
              <span className="nav-icon nav-icon-inline" aria-hidden="true">
                <LuUserPlus />
              </span>
              Sign up
            </NavLink>
          </>
        ) : null}
      </div>
      {token ? (
        <button
          type="button"
          className="btn sidebar-bottom-action"
          onClick={() => {
            logout();
            navigate("/");
            closeMenu();
          }}
        >
          <span className="nav-icon nav-icon-inline" aria-hidden="true">
            <LuLogOut />
          </span>
          Logout
        </button>
      ) : null}
    </header>
  );
}
