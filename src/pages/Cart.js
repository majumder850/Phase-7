import React from "react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { Link, useNavigate } from "react-router-dom";

function Cart() {
  const { cart, loading, removeFromCart, updateQuantity } = useCart();
  const { addToWishlist } = useWishlist();
  const navigate = useNavigate();

  const handleMoveToWishlist = (productId) => {
    addToWishlist(productId);
    removeFromCart(productId);
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <h4>Loading Cart...</h4>
      </div>
    );

  const validCartItems = cart
    ? cart.filter((item) => item.product != null)
    : [];

  if (validCartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2 className="fw-bold mb-4">MY CART</h2>
        <p className="text-muted fs-5">Your cart is empty.</p>
        <Link to="/products" className="btn btn-primary mt-3">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const totalItems = validCartItems.reduce(
    (acc, item) => acc + item.quantity,
    0,
  );
  const totalAmount = validCartItems.reduce(
    (acc, item) => acc + (item.product?.price || 0) * item.quantity,
    0,
  );

  const discount = totalAmount > 2000 ? 1000 : 0;
  const deliveryCharges = 499;
  const finalAmount = totalAmount - discount + deliveryCharges;

  return (
    <div className="container py-5">
      <h3 className="fw-bold text-center mb-5">MY CART ({totalItems})</h3>
      <div className="row g-4">
        <div className="col-lg-8">
          {validCartItems.map((item) => (
            <div
              className="card mb-3 border-0 shadow-sm rounded-0"
              key={item.product._id}
            >
              <div className="row g-0">
                <div className="col-md-4 bg-light d-flex align-items-center justify-content-center p-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="img-fluid"
                    style={{ maxHeight: "200px", objectFit: "contain" }}
                  />
                </div>
                <div className="col-md-8">
                  <div className="card-body p-4">
                    <h5 className="card-title mb-2">{item.product.name}</h5>
                    <h4 className="fw-bold mb-1">
                      ₹{item.product.price}{" "}
                      <small className="text-muted text-decoration-line-through fs-6 fw-normal">
                        ₹{item.product.price + 1000}
                      </small>
                    </h4>
                    <p className="text-muted small mb-4">50% off</p>
                    <div className="d-flex align-items-center mb-4">
                      <span className="fw-bold me-3">Quantity:</span>
                      <button
                        className="btn btn-outline-secondary btn-sm rounded-circle px-2"
                        onClick={() =>
                          updateQuantity(item.product._id, item.quantity - 1)
                        }
                      >
                        -
                      </button>
                      <span className="mx-3 fw-semibold">{item.quantity}</span>
                      <button
                        className="btn btn-outline-secondary btn-sm rounded-circle px-2"
                        onClick={() =>
                          updateQuantity(item.product._id, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                    <div className="d-flex gap-3">
                      <button
                        className="btn btn-secondary text-white fw-bold px-4 rounded-0"
                        style={{
                          backgroundColor: "#9ca3af",
                          border: "none",
                        }}
                        onClick={() => removeFromCart(item.product._id)}
                      >
                        Remove From Cart
                      </button>
                      <button
                        className="btn btn-outline-secondary fw-bold px-4 rounded-0"
                        onClick={() => handleMoveToWishlist(item.product._id)}
                      >
                        Move to Wishlist
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-0 p-4">
            <h5 className="fw-bold border-bottom pb-3 mb-3">PRICE DETAILS</h5>
            <div className="d-flex justify-content-between mb-3">
              <span className="text-muted">
                Price ({totalItems} item{totalItems > 1 ? "s" : ""})
              </span>
              <span className="fw-semibold">₹{totalAmount}</span>
            </div>
            <div className="d-flex justify-content-between mb-3">
              <span className="text-muted">Discount</span>
              <span className="fw-semibold text-success">- ₹{discount}</span>
            </div>
            <div className="d-flex justify-content-between mb-3 border-bottom pb-3">
              <span className="text-muted">Delivery Charges</span>
              <span className="fw-semibold">₹{deliveryCharges}</span>
            </div>
            <div className="d-flex justify-content-between mb-4">
              <span className="fw-bold fs-5">TOTAL AMOUNT</span>
              <span className="fw-bold fs-5">₹{finalAmount.toFixed(2)}</span>
            </div>
            <p className="text-success fw-semibold small border-bottom pb-3 mb-4">
              You will save ₹{discount} on this order
            </p>
            <button
              className="btn btn-primary w-100 fw-bold py-2 rounded-0"
              onClick={() => navigate("/checkout")}
            >
              PLACE ORDER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
