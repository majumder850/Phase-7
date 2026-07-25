import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const { wishlist } = useWishlist();
  const { cart } = useCart();

  const wishlistCount = wishlist ? wishlist.length : 0;
  const validCartItems = cart
    ? cart.filter((item) => item.product != null)
    : [];
  const cartCount = validCartItems.reduce(
    (acc, item) => acc + item.quantity,
    0,
  );

  const hideSearchPaths = ["/cart", "/checkout"];
  const showSearch = !hideSearchPaths.includes(location.pathname);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${searchTerm.trim()}`);
    } else {
      navigate(`/products`);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom px-4 py-3 shadow-sm">
      <div className="container-fluid d-flex justify-content-between align-items-center">
        <Link to="/" className="navbar-brand fw-bold text-secondary m-0">
          MyShoppingSite
        </Link>
        {showSearch && (
          <form
            onSubmit={handleSearch}
            className="d-flex justify-content-center flex-grow-1 mx-4"
          >
            <div className="input-group" style={{ maxWidth: "450px" }}>
              <span className="input-group-text bg-white text-muted border-end-0">
                🔍
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0 shadow-none"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </form>
        )}
        <div className="d-flex align-items-center ms-auto">
          {location.pathname === "/" && (
            <Link to="/login" className="btn btn-secondary me-3 px-4">
              Login
            </Link>
          )}
          <Link
            to="/profile"
            className="text-dark text-decoration-none mx-2 fw-semibold"
          >
            Profile
          </Link>
          <Link
            to="/wishlist"
            className="text-dark text-decoration-none mx-3 position-relative"
          >
            <span className="fs-4">♡</span>
            {wishlistCount > 0 && (
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style={{ fontSize: "0.6rem", padding: "0.25em 0.4em" }}
              >
                {wishlistCount}
              </span>
            )}
          </Link>
          <Link
            to="/cart"
            className="text-dark text-decoration-none ms-3 d-flex align-items-center position-relative"
          >
            <div className="position-relative">
              <span className="fs-4">🛒</span>
              {cartCount > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                  style={{ fontSize: "0.6rem", padding: "0.25em 0.4em" }}
                >
                  {cartCount}
                </span>
              )}
            </div>
            <span className="ms-2 fw-semibold text-muted">Cart</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
