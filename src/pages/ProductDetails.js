import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("M");

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        setLoading(true);
        window.scrollTo(0, 0);

        const productRes = await fetch(
          `https://e-commerce-back-end-rho.vercel.app/api/products/${productId}`,
        );
        if (!productRes.ok) throw new Error("Failed to fetch product details.");

        const productResult = await productRes.json();
        const currentProduct = productResult.data.product;
        setProduct(currentProduct);

        const allProductsRes = await fetch(
          `https://e-commerce-back-end-rho.vercel.app/api/products`,
        );

        if (allProductsRes.ok) {
          const allProductsResult = await allProductsRes.json();
          const allProducts = allProductsResult.data.products;
          const currentCategory =
            currentProduct.category?.name || currentProduct.category;

          let otherProducts = allProducts.filter((p) => p._id !== productId);
          const sameCategoryProducts = otherProducts.filter((p) => {
            const pCat = p.category?.name || p.category;
            return pCat === currentCategory;
          });

          const finalRelated =
            sameCategoryProducts.length > 0
              ? sameCategoryProducts
              : otherProducts;
          setRelatedProducts(finalRelated.slice(0, 4));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProductData();
  }, [productId]);

  const handleIncrease = () => setQuantity((prev) => prev + 1);
  const handleDecrease = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAddToCart = () => addToCart(product._id);

  const handleBuyNow = async () => {
    for (let i = 0; i < quantity; i++) {
      await addToCart(product._id);
    }
    navigate("/cart");
  };

  const handleAddToWishlist = () => addToWishlist(product._id);

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container text-center py-5">
        <h4 className="text-danger">Oops! Product not found.</h4>
        <p className="text-muted">{error}</p>
        <button
          className="btn btn-secondary mt-3"
          onClick={() => navigate("/products")}
        >
          Back to Products
        </button>
      </div>
    );
  }

  const categoryName = product.category?.name || product.category;
  const isApparel = ["Men", "Women", "Kids"].includes(categoryName);

  return (
    <div className="container py-5">
      {/* MAIN PRODUCT DETAILS */}
      <div className="row bg-white p-4 shadow-sm rounded mb-5">
        <div className="col-md-5 text-center position-relative mb-4 mb-md-0">
          <button
            onClick={handleAddToWishlist}
            className="btn btn-light rounded-circle position-absolute top-0 end-0 m-3 shadow-sm d-flex justify-content-center align-items-center"
            style={{ width: "40px", height: "40px", zIndex: 10 }}
            title="Add to Wishlist"
          >
            <span className="text-secondary fs-5">♡</span>
          </button>
          <img
            src={product.image}
            alt={product.name}
            className="img-fluid rounded"
            style={{ maxHeight: "500px", objectFit: "cover" }}
          />
        </div>

        <div className="col-md-7 ps-md-5 d-flex flex-column justify-content-center">
          <h2 className="fw-bold mb-2">{product.name}</h2>
          <div className="d-flex align-items-center mb-3">
            <span className="text-warning fs-5 me-2">
              {"★".repeat(Math.round(product.rating || 0))}
              {"☆".repeat(5 - Math.round(product.rating || 0))}
            </span>
            <span className="text-muted small">
              ({product.rating ? parseFloat(product.rating).toFixed(1) : "0.0"}{" "}
              Ratings)
            </span>
          </div>
          <h3 className="fw-bold mb-3">₹{product.price}</h3>

          <div className="mb-3 d-flex align-items-center">
            <span className="fw-bold me-3">Quantity:</span>
            <button
              className="btn btn-outline-secondary btn-sm rounded-circle px-2"
              onClick={handleDecrease}
            >
              -
            </button>
            <span className="mx-3 fw-semibold">{quantity}</span>
            <button
              className="btn btn-outline-secondary btn-sm rounded-circle px-2"
              onClick={handleIncrease}
            >
              +
            </button>
          </div>

          {isApparel && (
            <div className="mb-4 d-flex align-items-center">
              <span className="fw-bold me-3">Size:</span>
              {["S", "M", "L", "XL", "XXL"].map((size) => (
                <button
                  key={size}
                  className={`btn btn-sm me-2 ${selectedSize === size ? "btn-primary border-primary" : "btn-outline-secondary"}`}
                  onClick={() => setSelectedSize(size)}
                  style={{ width: "40px" }}
                >
                  {size}
                </button>
              ))}
            </div>
          )}

          <div className="d-grid gap-3 d-md-block mb-4 mt-2">
            {/* BUY NOW  */}
            <button
              className="btn btn-primary px-5 py-2 me-md-3 fw-bold rounded-0"
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
            <button
              className="btn btn-secondary text-white px-5 py-2 fw-bold rounded-0"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>
          </div>
          <hr />

          <div className="mt-3">
            <h6 className="fw-bold">Description:</h6>
            <p className="text-muted" style={{ lineHeight: "1.8" }}>
              {product.description ||
                "Elevate your style with this premium product. Combining timeless design with modern flair, it offers effortless style and long-lasting durability. Ideal for any occasion."}
            </p>
          </div>

          <div className="d-flex justify-content-between mt-4 text-center">
            <div>
              <span className="fs-3 d-block mb-1">📦</span>
              <small className="text-muted">
                10 Days
                <br />
                Returnable
              </small>
            </div>
            <div>
              <span className="fs-3 d-block mb-1">💳</span>
              <small className="text-muted">
                Pay on
                <br />
                Delivery
              </small>
            </div>
            <div>
              <span className="fs-3 d-block mb-1">🚚</span>
              <small className="text-muted">
                Free
                <br />
                Delivery
              </small>
            </div>
            <div>
              <span className="fs-3 d-block mb-1">🔒</span>
              <small className="text-muted">
                Secure
                <br />
                Payment
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS SECTION */}
      {relatedProducts.length > 0 && (
        <div className="mt-5">
          <hr className="mb-5" />
          <h5 className="fw-bold mb-4">More items you may like</h5>
          <div className="row g-4">
            {relatedProducts.map((relatedProd) => (
              <div className="col-md-4 col-lg-3" key={relatedProd._id}>
                <div className="card h-100 border-0 bg-light shadow-sm position-relative rounded-0">
                  <button
                    className="btn btn-light rounded-circle position-absolute top-0 end-0 m-2 d-flex justify-content-center align-items-center shadow-sm"
                    style={{ width: "35px", height: "35px", zIndex: 10 }}
                    onClick={() => addToWishlist(relatedProd._id)}
                  >
                    <span className="text-secondary"> ♡ </span>
                  </button>
                  <Link
                    to={`/products/${relatedProd._id}`}
                    className="text-decoration-none text-dark"
                  >
                    <img
                      src={relatedProd.image}
                      className="card-img-top rounded-0"
                      alt={relatedProd.name}
                      style={{ objectFit: "cover", height: "250px" }}
                    />
                    <div className="card-body text-center bg-white p-3 pb-0">
                      <h6 className="card-title text-truncate mb-1">
                        {relatedProd.name}
                      </h6>
                      <div className="text-warning small mb-2">
                        {"★".repeat(Math.round(relatedProd.rating || 0))}
                        {"☆".repeat(5 - Math.round(relatedProd.rating || 0))}
                        <span className="text-muted ms-1">
                          (
                          {relatedProd.rating
                            ? parseFloat(relatedProd.rating).toFixed(1)
                            : "0.0"}
                          )
                        </span>
                      </div>
                    </div>
                  </Link>
                  <div className="card-body text-center bg-white p-3 pt-0">
                    <p className="card-text fw-bold fs-5 mb-3">
                      ₹{relatedProd.price}
                    </p>
                    <button
                      className="btn w-100 rounded-0 fw-bold btn-secondary text-white"
                      style={{ backgroundColor: "#9ca3af", border: "none" }}
                      onClick={() => addToCart(relatedProd._id)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetails;
