import React from "react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

function Wishlist() {
  const { wishlist, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (productId) => {
    addToCart(productId);
    removeFromWishlist(productId);
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <h4>Loading Wishlist...</h4>
      </div>
    );

  return (
    <div className="container py-5">
      <h2 className="fw-bold text-center mb-5">
        My Wishlist ({wishlist.length})
      </h2>

      {wishlist.length === 0 ? (
        <div className="text-center">
          <p className="text-muted fs-5">Your wishlist is empty.</p>
          <Link to="/products" className="btn btn-primary mt-3">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {wishlist.map((product) => (
            <div className="col-md-4 col-lg-3" key={product._id}>
              <div className="card h-100 border-0 bg-light shadow-sm position-relative rounded-0">
                {/* Removing from Wishlist Button */}
                <button
                  onClick={() => removeFromWishlist(product._id)}
                  className="btn btn-light rounded-circle position-absolute top-0 end-0 m-2 d-flex justify-content-center align-items-center shadow-sm"
                  style={{ width: "35px", height: "35px", zIndex: 10 }}
                  title="Remove from Wishlist"
                >
                  <span className="text-danger fw-bold">✕</span>
                </button>

                <Link
                  to={`/products/${product._id}`}
                  className="text-decoration-none text-dark"
                >
                  <img
                    src={product.image}
                    className="card-img-top rounded-0"
                    alt={product.name}
                    style={{ objectFit: "cover", height: "250px" }}
                  />
                  <div className="card-body text-center bg-white p-3 pb-0">
                    <h6 className="card-title text-truncate mb-1">
                      {product.name}
                    </h6>
                  </div>
                </Link>

                <div className="card-body text-center bg-white p-3 pt-0">
                  <p className="card-text fw-bold fs-5 mb-3">
                    ₹{product.price}
                  </p>
                  <button
                    className="btn w-100 rounded-0 fw-bold btn-secondary text-white"
                    style={{ backgroundColor: "#9ca3af", border: "none" }}
                    onClick={() => handleMoveToCart(product._id)}
                  >
                    Move to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
