import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { useCart } from "../context/CartContext";
import { FaHeart } from "react-icons/fa";
import "../styles/products.css";

function Products() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { fetchCart } = useCart();

  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedColors, setSelectedColors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [addedProduct, setAddedProduct] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const productsPerPage = 10;

  const params = new URLSearchParams(location.search);
  const categoryParam = params.get("category") || "";
  const searchParam = params.get("search") || "";

  const categories = [...new Set(products.map((p) => p.category))];

  const loadCart = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/cart", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch (err) {
      console.error("Klaida skaitant krepšelį:", err);
    }
  };

  useEffect(() => {
    axios
      .get("http://localhost:3000/api/products")
      .then((res) => {
        setProducts(res.data);
        setSelectedCategory(
          categoryParam === "Visos kategorijos" ? "" : categoryParam
        );
        setSearch(searchParam);
      })
      .catch((err) => console.error("Produktų klaida:", err));

    if (user) {
      loadCart();
    }
  }, [categoryParam, searchParam, user]);

  const addToCart = async (product, color) => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
          color: color,
        }),
      });

      if (res.ok) {
        setAddedProduct(product);
        setShowModal(true);
        fetchCart();
        loadCart();
      } else {
        console.error("Klaida pridedant į krepšelį");
      }
    } catch (err) {
      console.error("Klaida pridedant į krepšelį:", err);
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "title-asc") return a.title.localeCompare(b.title);
    if (sortBy === "title-desc") return b.title.localeCompare(a.title);
    return 0;
  });

  const filteredProducts = sortedProducts.filter(
    (product) =>
      product.title.toLowerCase().includes(search.toLowerCase()) &&
      (!maxPrice || product.price <= parseFloat(maxPrice)) &&
      (!selectedCategory || product.category === selectedCategory) &&
      (!selectedColor ||
        (product.color && JSON.parse(product.color).includes(selectedColor)))
  );

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const getQuantityInCart = (productId, color) => {
    const item = (cartItems || []).find(
      (ci) => ci.id === productId && ci.color === color
    );
    return item ? item.quantity : 0;
  };

  const uniqueColors = Array.from(
    new Set(
      products.flatMap((product) =>
        product.color ? JSON.parse(product.color) : []
      )
    )
  );

  const mapColorNameToHex = (colorName) => {
    switch (colorName.toLowerCase()) {
      case "raudona": return "#ff4d4d";
      case "juoda": return "#000000";
      case "balta": return "#ffffff";
      case "mėlyna": return "#3f51b5";
      case "kreminė": return "#f5f5dc";
      case "rožinė": return "#ff69b4";
      case "violetinė": return "#8a2be2";
      case "žalia": return "#4caf50";
      case "geltona": return "#ffeb3b";
      default: return "#ccc";
    }
  };

  return (
    <div className="container mt-4 products-page">
      <h2 className="mb-4">Visos kolonėlės</h2>

      {/* Mygtukas "Filtruoti" tik ant mažų ekranų */}
      <div className="d-block d-md-none mb-3">
        <button
          className="btn btn-outline-secondary w-100"
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? "Slėpti filtrus" : "Rodyti filtrus"}
        </button>
      </div>

      <div className="row">
        {/* Sidebar */}
        <div
          className={`col-md-3 filters-sidebar mb-4 ${
            showFilters ? "d-block" : "d-none d-md-block"
          }`}
        >
          <h5>Filtruoti pagal spalvą</h5>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {uniqueColors.map((color, index) => (
              <div
                key={index}
                className={`btn-color-circle ${
                  selectedColor === color ? "active" : ""
                }`}
                style={{ backgroundColor: mapColorNameToHex(color) }}
                onClick={() => {
                  setSelectedColor(selectedColor === color ? "" : color);
                  setCurrentPage(1);
                }}
              ></div>
            ))}
          </div>

          <h5>Maksimali kaina (€)</h5>
          <input
            type="number"
            placeholder="Pvz. 100"
            className="form-control mb-4"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setCurrentPage(1);
            }}
          />

          <h5>Kategorija</h5>
          <select
            className="form-select mb-4"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Visos kategorijos</option>
            {categories.map((cat, i) => (
              <option key={i} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <h5>Rūšiuoti</h5>
          <select
            className="form-select mb-4"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Rūšiuoti</option>
            <option value="price-asc">Kaina: nuo žemiausios</option>
            <option value="price-desc">Kaina: nuo aukščiausios</option>
            <option value="title-asc">Pavadinimas: A–Z</option>
            <option value="title-desc">Pavadinimas: Z–A</option>
          </select>
        </div>

        {/* Produktai */}
        <div className="col-md-9">
          {/* Paieška */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Ieškoti pagal pavadinimą"
              className="form-control"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Produktų kortelės */}
          <div className="row products-grid">
            {currentProducts.length === 0 && (
              <p>Prekių nerasta pagal pasirinktus filtrus.</p>
            )}

            {currentProducts.map((product) => {
              const favorite = isFavorite(product.id);
              const productImages = product.images
                ? JSON.parse(product.images)
                : [];
              const firstImage =
                productImages.length > 0 ? productImages[0] : "/placeholder.jpg";

              const productColors = product.color
                ? JSON.parse(product.color)
                : [];
              const selectedCardColor = selectedColors[product.id] || "";
              const quantityInCart = getQuantityInCart(
                product.id,
                selectedCardColor
              );

              return (
                <div className="col-md-4 mb-4" key={product.id}>
                  <div className="card product-card h-100">
                    <img
                      src={firstImage}
                      className="card-img-top product-img"
                      alt={product.title}
                      onClick={() => navigate(`/product/${product.id}`)}
                    />

                    <div
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        fontSize: "1.6rem",
                        color: favorite ? "red" : "rgba(0,0,0,0.3)",
                        zIndex: 10,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!user) {
                          navigate("/login");
                          return;
                        }
                        favorite
                          ? removeFavorite(product.id)
                          : addFavorite(product.id);
                      }}
                    >
                      <FaHeart />
                    </div>

                    <div className="card-body d-flex flex-column">
                      <h5 className="card-title mb-2">{product.title}</h5>

                      <div className="d-flex flex-wrap gap-2 mb-2">
                        {productColors.map((color, index) => (
                          <div
                            key={index}
                            className={`btn-color-circle ${
                              selectedCardColor === color ? "active" : ""
                            }`}
                            style={{ backgroundColor: mapColorNameToHex(color) }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedColors((prev) => ({
                                ...prev,
                                [product.id]: color,
                              }));
                            }}
                          ></div>
                        ))}
                      </div>

                      <p className="fw-bold mb-3" style={{ fontSize: "1.1rem" }}>
                        {product.price} €
                      </p>

                      <button
                        className="btn btn-main mt-auto"
                        disabled={!selectedCardColor}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product, selectedCardColor);
                        }}
                      >
                        {quantityInCart > 0
                          ? `Pridėta (${quantityInCart} vnt.)`
                          : "Į krepšelį"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="mt-4">
              <ul className="pagination justify-content-center">
                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    «
                  </button>
                </li>
                {Array.from({ length: totalPages }, (_, index) => (
                  <li
                    key={index + 1}
                    className={`page-item ${currentPage === index + 1 ? "active" : ""}`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(index + 1)}
                    >
                      {index + 1}
                    </button>
                  </li>
                ))}
                <li
                  className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
                >
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    »
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;
