import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [newAddress, setNewAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
  });

  const userId = "64f1b2c3e4d5a6b7c8d9e0f1";
  const ADDRESS_API =
    "https://e-commerce-back-end-rho.vercel.app/api/addresses";
  const ORDER_API = "https://e-commerce-back-end-rho.vercel.app/api/orders";

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${ADDRESS_API}/${userId}`);
      const result = await res.json();
      setAddresses(result.data?.addresses || []);
      if (result.data?.addresses?.length > 0 && !selectedAddress) {
        setSelectedAddress(result.data.addresses[0]._id);
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
      toast.error("Failed to load addresses.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async () => {
    try {
      await fetch(ADDRESS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAddress, user: userId, country: "India" }),
      });
      toast.success("Address added successfully!");
      resetForm();
      fetchAddresses();
    } catch (error) {
      console.error("Error adding address:", error);
      toast.error("Failed to add address.");
    }
  };

  const handleUpdateAddress = async () => {
    try {
      await fetch(`${ADDRESS_API}/${editingAddressId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAddress),
      });
      toast.success("Address updated successfully!");
      resetForm();
      fetchAddresses();
    } catch (error) {
      console.error("Error updating address:", error);
      toast.error("Failed to update address.");
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await fetch(`${ADDRESS_API}/${addressId}`, { method: "DELETE" });
      toast.success("Address deleted.");
      if (selectedAddress === addressId) {
        setSelectedAddress(null);
      }
      fetchAddresses();
    } catch (error) {
      console.error("Error deleting address:", error);
      toast.error("Failed to delete address.");
    }
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (editingAddressId) {
      handleUpdateAddress();
    } else {
      handleAddAddress();
    }
  };

  const startEditing = (addr) => {
    setNewAddress({
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zipCode: addr.zipCode,
    });
    setEditingAddressId(addr._id);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setShowAddForm(false);
    setEditingAddressId(null);
    setNewAddress({ street: "", city: "", state: "", zipCode: "" });
  };

  const validCartItems = cart
    ? cart.filter((item) => item.product != null)
    : [];

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.warning("Please select a delivery address.");
      return;
    }
    const orderItems = validCartItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      price: item.product.price,
    }));
    try {
      const res = await fetch(ORDER_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: userId,
          orderItems: orderItems,
          shippingAddress: selectedAddress,
          paymentMethod: "Cash on Delivery",
          totalAmount: finalAmount,
        }),
      });
      if (res.ok) {
        setOrderSuccess(true);
        toast.success("Order placed successfully!");
        if (typeof clearCart === "function") {
          clearCart();
        }
      } else {
        toast.error("Failed to place order.");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error("Failed to place order.");
    }
  };

  const totalAmount = validCartItems.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );
  const discount = totalAmount > 2000 ? 1000 : 0;
  const deliveryCharges = 499;
  const finalAmount = totalAmount - discount + deliveryCharges;

  if (orderSuccess) {
    return (
      <div className="container py-5 text-center mt-5">
        <h1 className="text-success mb-3">✅</h1>
        <h2 className="fw-bold mb-4">Order Placed Successfully!</h2>
        <p className="text-muted fs-5 mb-4">
          Thank you for shopping with MyShoppingSite. Your order is being
          processed.
        </p>
        <button
          className="btn btn-primary px-4"
          onClick={() => {
            navigate("/");
          }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  if (validCartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4 className="mb-4">You have no items to checkout.</h4>
        <Link className="btn btn-primary" to="/products">
          Go to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Checkout</h2>
      <div className="row g-5">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 rounded-0 p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold m-0">1. Delivery Address</h5>
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => {
                  resetForm();
                  setShowAddForm(true);
                }}
              >
                + Add New Address
              </button>
            </div>

            {loading ? (
              <p>Loading addresses...</p>
            ) : addresses.length === 0 && !showAddForm ? (
              <div className="alert alert-warning">
                No saved addresses found. Please add one to continue.
              </div>
            ) : (
              <div className="mb-3">
                {addresses.map((addr) => (
                  <div
                    className={`card p-3 mb-3 border ${selectedAddress === addr._id ? "border-primary shadow-sm" : ""}`}
                    key={addr._id}
                    onClick={() => setSelectedAddress(addr._id)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="form-check flex-grow-1 mb-0">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="address"
                          checked={selectedAddress === addr._id}
                          readOnly
                        />
                        <label className="form-check-label fw-semibold">
                          {addr.street}, {addr.city}, {addr.state} -{" "}
                          {addr.zipCode}
                        </label>
                      </div>
                      <div>
                        <button
                          className="btn btn-sm btn-outline-secondary me-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditing(addr);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAddress(addr._id);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showAddForm && (
              <form
                onSubmit={handleAddressSubmit}
                className="bg-light p-3 border rounded mt-3"
              >
                <h6 className="fw-bold mb-3">
                  {editingAddressId ? "Edit Address" : "Add a New Address"}
                </h6>
                <div className="row g-2 mb-3">
                  <div className="col-12">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Street Address"
                      required
                      value={newAddress.street}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, street: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="City"
                      required
                      value={newAddress.city}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, city: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="State"
                      required
                      value={newAddress.state}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, state: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Zip Code"
                      required
                      value={newAddress.zipCode}
                      onChange={(e) =>
                        setNewAddress({
                          ...newAddress,
                          zipCode: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm px-4">
                  {editingAddressId ? "Update Address" : "Save Address"}
                </button>
                <button
                  type="button"
                  className="btn btn-link btn-sm text-muted ms-2"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              </form>
            )}
          </div>

          <div className="card shadow-sm border-0 rounded-0 p-4 text-muted">
            <h5 className="fw-bold m-0 text-dark mb-3">2. Payment Method</h5>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                checked
                readOnly
              />
              <label className="form-check-label text-dark fw-semibold">
                Cash on Delivery (Default)
              </label>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-0 p-4">
            <h5 className="fw-bold border-bottom pb-3 mb-3">ORDER SUMMARY</h5>
            <div className="mb-4">
              {validCartItems.map((item) => (
                <div
                  key={item.product._id}
                  className="d-flex justify-content-between mb-2 small text-muted"
                >
                  <span>
                    {item.quantity}x {item.product.name.substring(0, 20)}...
                  </span>
                  <span>₹{item.product.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="d-flex justify-content-between mb-3 border-top pt-3">
              <span className="text-muted">Total Price</span>
              <span className="fw-semibold">₹{totalAmount}</span>
            </div>
            <div className="d-flex justify-content-between mb-3">
              <span className="text-muted">Discount</span>
              <span className="fw-semibold text-success">- ₹{discount}</span>
            </div>
            <div className="d-flex justify-content-between mb-3 border-bottom pb-3">
              <span className="text-muted">Delivery</span>
              <span className="fw-semibold">₹{deliveryCharges}</span>
            </div>
            <div className="d-flex justify-content-between mb-4">
              <span className="fw-bold fs-5">TOTAL</span>
              <span className="fw-bold fs-5">₹{finalAmount}</span>
            </div>
            <button
              className="btn btn-primary w-100 fw-bold py-2 rounded-0"
              onClick={handlePlaceOrder}
              disabled={addresses.length === 0 || !selectedAddress}
            >
              CONFIRM ORDER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
