import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

function Profile() {
  const [user, setUser] = useState({
    name: "John Doe",
    email: "johndoe@example.com",
    phone: "+91 9876543210",
  });
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
  });

  const userId = "64f1b2c3e4d5a6b7c8d9e0f1";
  const USER_API = "https://e-commerce-back-end-rho.vercel.app/api/users";
  const ADDRESS_API =
    "https://e-commerce-back-end-rho.vercel.app/api/addresses";
  const ORDER_API = "https://e-commerce-back-end-rho.vercel.app/api/orders";

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const userRes = await fetch(`${USER_API}/${userId}`);
      if (userRes.ok) {
        const userResult = await userRes.json();
        if (userResult.data?.user) {
          setUser(userResult.data.user);
        }
      }

      const addrRes = await fetch(`${ADDRESS_API}/${userId}`);
      const addrResult = await addrRes.json();
      setAddresses(addrResult.data?.addresses || []);

      const orderRes = await fetch(`${ORDER_API}/user/${userId}`);
      const orderResult = await orderRes.json();
      setOrders(orderResult.data?.orders || []);
    } catch (error) {
      console.error("Error fetching profile details:", error);
      toast.error("Failed to load profile data.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(ADDRESS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAddress, user: userId, country: "India" }),
      });
      if (res.ok) {
        toast.success("Address added successfully!");
        setNewAddress({ street: "", city: "", state: "", zipCode: "" });
        setShowAddForm(false);
        fetchProfileData();
      } else {
        toast.error("Failed to add address.");
      }
    } catch (error) {
      console.error("Error adding address:", error);
      toast.error("Failed to add address.");
    }
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading profile...</span>
        </div>
      </div>
    );
  }

  const validOrders = orders.filter((order) => {
    if (!order.orderItems || order.orderItems.length === 0) return false;
    return order.orderItems.some(
      (item) =>
        item.product && typeof item.product === "object" && item.product.name,
    );
  });

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">User Profile</h2>
      <div className="row g-4">
        {/* User Details & Addresses */}
        <div className="col-lg-5">
          <div className="card shadow-sm border-0 rounded-0 p-4 mb-4">
            <h5 className="fw-bold border-bottom pb-3 mb-3">Account Details</h5>
            <div className="mb-2">
              <span className="text-muted small d-block">Full Name</span>
              <span className="fw-semibold fs-5">{user.name}</span>
            </div>
            <div className="mb-2">
              <span className="text-muted small d-block">Email Address</span>
              <span className="fw-semibold">{user.email}</span>
            </div>
            <div className="mb-2">
              <span className="text-muted small d-block">Phone Number</span>
              <span className="fw-semibold">
                {user.phone || "Not Provided"}
              </span>
            </div>
          </div>

          <div className="card shadow-sm border-0 rounded-0 p-4">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <h5 className="fw-bold m-0">Saved Addresses</h5>
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => setShowAddForm(!showAddForm)}
              >
                {showAddForm ? "Cancel" : "+ Add New Address"}
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddAddress}
                className="bg-light p-3 border rounded mb-3"
              >
                <h6 className="fw-bold mb-3">Add a New Address</h6>
                <div className="row g-2 mb-3">
                  <div className="col-12">
                    <input
                      type="text"
                      className="form-control form-control-sm"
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
                      className="form-control form-control-sm"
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
                      className="form-control form-control-sm"
                      placeholder="State"
                      required
                      value={newAddress.state}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, state: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-12">
                    <input
                      type="text"
                      className="form-control form-control-sm"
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
                  Save Address
                </button>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className="text-muted small">No saved addresses found.</p>
            ) : (
              addresses.map((addr) => (
                <div key={addr._id} className="border-bottom pb-2 mb-2">
                  <p className="mb-0 small text-muted">
                    {addr.street}, {addr.city}, {addr.state} - {addr.zipCode}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Order History */}
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 rounded-0 p-4">
            <h5 className="fw-bold border-bottom pb-3 mb-3">Order History</h5>
            {validOrders.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-muted">You haven't placed any orders yet.</p>
                <Link to="/products" className="btn btn-primary btn-sm">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="accordion" id="orderHistoryAccordion">
                {validOrders.map((order, index) => {
                  const displayNames = order.orderItems
                    .map((item) => item.product?.name)
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <div className="accordion-item border mb-3" key={order._id}>
                      <h2 className="accordion-header" id={`heading${index}`}>
                        <button
                          className="accordion-button collapsed bg-light text-dark fw-semibold"
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#collapse${index}`}
                          aria-expanded="false"
                          aria-controls={`collapse${index}`}
                        >
                          <div className="d-flex justify-content-between w-100 pe-3 align-items-center">
                            <span
                              className="text-truncate me-2"
                              style={{ maxWidth: "60%" }}
                            >
                              {displayNames}
                            </span>
                            <span className="text-muted small flex-shrink-0">
                              ₹{order.totalAmount} | Status:{" "}
                              <strong className="text-primary">
                                Placed Order
                              </strong>
                            </span>
                          </div>
                        </button>
                      </h2>
                      <div
                        id={`collapse${index}`}
                        className="accordion-collapse collapse"
                        aria-labelledby={`heading${index}`}
                        data-bs-parent="#orderHistoryAccordion"
                      >
                        <div className="accordion-body">
                          <p className="small text-muted mb-2">
                            <strong>Placed on:</strong>{" "}
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                          <p className="small text-muted mb-2">
                            <strong>Payment Method:</strong>{" "}
                            {order.paymentMethod} ({order.paymentStatus})
                          </p>
                          <h6 className="fw-bold mt-3 mb-2 small">
                            Items Ordered:
                          </h6>
                          <ul className="list-group list-group-flush mb-3">
                            {order.orderItems.map((item, idx) => (
                              <li
                                key={idx}
                                className="list-group-item d-flex justify-content-between align-items-center px-0 py-1 small"
                              >
                                <span>
                                  {item.product?.name || "Product Item"} (x
                                  {item.quantity})
                                </span>
                                <span>₹{item.price * item.quantity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
