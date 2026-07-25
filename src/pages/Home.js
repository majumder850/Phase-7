import React from "react";
import { Link } from "react-router-dom";
import "../Home.css";

function Home() {
  const categories = ["Men", "Women", "Kids", "Electronics", "Home"];

  return (
    <div className="container">
      {/* CATEGORY */}
      <div className="row mt-4">
        {categories.map((item, index) => (
          <div className="col" key={index}>
            {/* Wrapping the category card in a Link to enable redirection */}
            <Link
              to={`/products?category=${item}`}
              className="text-decoration-none text-dark"
            >
              <div
                className="category-card text-center"
                style={{ cursor: "pointer" }}
              >
                {/* Adding a random query to the image so they all look different */}
                <img
                  src={`https://picsum.photos/300/120?random=${index}`}
                  alt={item}
                  className="img-fluid mb-2"
                />
                <p className="fw-bold">{item}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* HERO */}
      <div className="hero mt-4"></div>

      {/* PROMOTIONS */}
      <div className="row mt-4">
        <div className="col-md-6">
          <div className="promo p-3 bg-light rounded">
            <div className="box"></div>
            <div>
              <small className="text-muted">NEW ARRIVALS</small>
              <h3>Summer Collection</h3>
              <p className="mb-0">Check out our best winter collection</p>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="promo p-3 bg-light rounded">
            <div className="box"></div>
            <div>
              <small className="text-muted">NEW ARRIVALS</small>
              <h3>Summer Collection</h3>
              <p className="mb-0">Check out our best winter collection</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
