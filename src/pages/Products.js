import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Products() {
  const [params, setParams] = useSearchParams();
  const categoryParam = params.get("category");
  const searchParam = params.get("search");

  const ratingParam = params.get("rating");
  const sortParam = params.get("sort");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [priceRange, setPriceRange] = useState(5000);

  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();

  // FETCHING PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          "https://e-commerce-back-end-rho.vercel.app/api/products",
        );
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const result = await response.json();
        setProducts(result.data.products);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // FILTER LOGIC
  const filteredProducts = products.filter((product) => {
    const categoryName = product.category?.name || product.category;
    const matchesCategory = categoryParam
      ? categoryName === categoryParam
      : true;

    const matchesPrice = product.price <= priceRange;

    const matchesSearch = searchParam
      ? product.name.toLowerCase().includes(searchParam.toLowerCase())
      : true;

    const matchesRating = ratingParam
      ? (product.rating || 0) >= Number(ratingParam)
      : true;

    return matchesCategory && matchesPrice && matchesSearch && matchesRating;
  });

  // SORT LOGIC
  const displayedProducts = [...filteredProducts].sort((a, b) => {
    if (sortParam === "lowToHigh") return a.price - b.price;
    if (sortParam === "highToLow") return b.price - a.price;
    return 0;
  });

  // Function to handle category checkbox clicks
  const handleCategoryChange = (cat) => {
    const newParams = new URLSearchParams(params);
    if (categoryParam === cat) {
      newParams.delete("category");
    } else {
      newParams.set("category", cat);
    }
    setParams(newParams);
  };

  // Function to handle Radio Button filters
  const handleRadioChange = (key, value) => {
    const newParams = new URLSearchParams(params);
    newParams.set(key, value);
    setParams(newParams);
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <h4>Loading products...</h4>
      </div>
    );
  if (error)
    return (
      <div className="text-center mt-5 text-danger">
        <h4>Error: {error}</h4>
      </div>
    );

  return (
    <div className="container-fluid py-4 px-4">
      <div className="row">
        {/* SIDEBAR FILTERS */}
        <div className="col-md-3 pe-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="fw-bold mb-0">Filters</h5>
            <button
              className="btn btn-link text-dark text-decoration-underline p-0"
              onClick={() => {
                setPriceRange(5000);
                setParams({});
              }}
            >
              Clear
            </button>
          </div>

          {/* Price Range Slider */}
          <div className="mb-4">
            <h6 className="fw-bold mb-3">Max Price: ₹{priceRange}</h6>
            <div className="d-flex justify-content-between text-muted small mb-2">
              <span>₹50</span>
              <span>₹5000</span>
            </div>
            <input
              type="range"
              className="form-range"
              min="50"
              max="5000"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
            />
          </div>

          {/* Category Filter */}
          <div className="mb-4">
            <h6 className="fw-bold mb-3">Category</h6>
            {["Men", "Women", "Kids", "Electronics", "Home"].map((cat) => (
              <div className="form-check mb-2" key={cat}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={cat}
                  checked={categoryParam === cat}
                  onChange={() => handleCategoryChange(cat)}
                  style={{ cursor: "pointer" }}
                />
                <label
                  className="form-check-label text-muted"
                  htmlFor={cat}
                  style={{ cursor: "pointer" }}
                >
                  {cat}
                </label>
              </div>
            ))}
          </div>

          {/* 3. Rating Filter */}
          <div className="mb-4">
            <h6 className="fw-bold mb-3">Rating</h6>
            {[4, 3, 2, 1].map((star) => (
              <div className="form-check mb-2" key={star}>
                <input
                  className="form-check-input"
                  type="radio"
                  name="ratingFilter"
                  id={`rating-${star}`}
                  checked={ratingParam === String(star)}
                  onChange={() => handleRadioChange("rating", String(star))}
                  style={{ cursor: "pointer" }}
                />
                <label
                  className="form-check-label text-muted"
                  htmlFor={`rating-${star}`}
                  style={{ cursor: "pointer" }}
                >
                  {star} Stars & above
                </label>
              </div>
            ))}
          </div>

          {/* Sort By Filter */}
          <div className="mb-4">
            <h6 className="fw-bold mb-3">Sort by</h6>
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="radio"
                name="sortFilter"
                id="sortLowToHigh"
                checked={sortParam === "lowToHigh"}
                onChange={() => handleRadioChange("sort", "lowToHigh")}
                style={{ cursor: "pointer" }}
              />
              <label
                className="form-check-label text-muted"
                htmlFor="sortLowToHigh"
                style={{ cursor: "pointer" }}
              >
                Price - Low to High
              </label>
            </div>
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="radio"
                name="sortFilter"
                id="sortHighToLow"
                checked={sortParam === "highToLow"}
                onChange={() => handleRadioChange("sort", "highToLow")}
                style={{ cursor: "pointer" }}
              />
              <label
                className="form-check-label text-muted"
                htmlFor="sortHighToLow"
                style={{ cursor: "pointer" }}
              >
                Price - High to Low
              </label>
            </div>
          </div>
        </div>

        {/* MAIN PRODUCT GRID */}
        <div className="col-md-9">
          <div className="mb-4">
            <span className="fw-bold fs-5">
              {searchParam
                ? `Search Results for "${searchParam}"`
                : "Showing Products"}
            </span>
            <span className="text-muted ms-2 small">
              (Showing {displayedProducts.length} products)
              {categoryParam && ` in ${categoryParam}`}
            </span>
          </div>

          <div className="row g-4">
            {displayedProducts.length > 0 ? (
              displayedProducts.map((product) => (
                <div className="col-md-4 col-lg-3" key={product._id}>
                  <div className="card h-100 border-0 bg-light shadow-sm position-relative rounded-0">
                    <button
                      className="btn btn-light rounded-circle position-absolute top-0 end-0 m-2 d-flex justify-content-center align-items-center shadow-sm"
                      style={{ width: "35px", height: "35px", zIndex: 10 }}
                      onClick={() => addToWishlist(product._id)}
                    >
                      <span className="text-secondary"> ♡ </span>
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
                        <div className="text-warning small mb-2">
                          {"★".repeat(Math.round(product.rating || 0))}
                          {"☆".repeat(5 - Math.round(product.rating || 0))}
                          <span className="text-muted ms-1">
                            (
                            {product.rating
                              ? parseFloat(product.rating).toFixed(1)
                              : "0.0"}
                            )
                          </span>
                        </div>
                      </div>
                    </Link>
                    <div className="card-body text-center bg-white p-3 pt-0">
                      <p className="card-text fw-bold fs-5 mb-3">
                        ₹{product.price}
                      </p>
                      <button
                        className="btn w-100 rounded-0 fw-bold btn-secondary text-white"
                        style={{ backgroundColor: "#9ca3af", border: "none" }}
                        onClick={() => addToCart(product._id)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center py-5">
                <h5 className="text-muted">
                  No products found matching your criteria.
                </h5>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Products;
