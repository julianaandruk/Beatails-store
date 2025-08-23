import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { useCart } from "../context/CartContext";
import { FaHeart } from "react-icons/fa";
import "../styles/productdetails.css";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { fetchCart } = useCart();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    axios.get(`http://localhost:3000/api/products/${id}`)
      .then(res => {
        setProduct(res.data);
        const parsedColors = res.data.color ? JSON.parse(res.data.color) : [];
        if (parsedColors.length > 0) {
          setSelectedColor(parsedColors[0]);
        }
      })
      .catch(err => console.error("Produktas nerastas:", err));

    axios.get(`http://localhost:3000/api/products`)
      .then(res => setAllProducts(res.data))
      .catch(err => console.error("Klaida gaunant produktus:", err));

    if (user) {
      loadCart();
    }
  }, [id, user]);

  const loadCart = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/cart", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch (err) {
      console.error("Klaida skaitant krepšelį:", err);
    }
  };

  const addToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
          color: selectedColor
        })
      });

      if (res.ok) {
        fetchCart();
        loadCart();
        setShowModal(true);
      } else {
        console.error("Klaida pridedant į krepšelį");
      }
    } catch (err) {
      console.error("Klaida pridedant į krepšelį:", err);
    }
  };

  const getQuantityInCart = (productId) => {
    const item = cartItems.find(ci => ci.id === productId);
    return item ? item.quantity : 0;
  };

  const quantityInCart = getQuantityInCart(product?.id);
  const productImages = product?.images ? JSON.parse(product.images) : [];
  const productColors = product?.color ? JSON.parse(product.color) : [];

  const relatedProducts = allProducts
    .filter(p => p.category === product?.category && p.id !== product?.id)
    .slice(0, 4);

  const showPrevImage = () => {
    setCurrentImageIndex(prev =>
      prev === 0 ? productImages.length - 1 : prev - 1
    );
  };

  const showNextImage = () => {
    setCurrentImageIndex(prev =>
      prev === productImages.length - 1 ? 0 : prev + 1
    );
  };

  if (!product) return <p className="text-center my-5">Kraunama...</p>;

  return (
    <>
      <div className="container mt-5 product-details-page">
        <div className="row align-items-center">
          <div className="col-md-6 mb-4">
            {productImages.length > 0 ? (
              <div className="product-gallery-wrapper">
                <img
                  src={productImages[currentImageIndex]}
                  alt={product.title}
                  className="gallery-image-fixed"
                />
                {productImages.length > 1 && (
                  <>
                    <button className="gallery-arrow left" onClick={showPrevImage}>
                      ‹
                    </button>
                    <button className="gallery-arrow right" onClick={showNextImage}>
                      ›
                    </button>
                  </>
                )}
              </div>
            ) : (
              <p>Nuotraukų nėra</p>
            )}
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center mb-3" style={{ gap: "10px" }}>
              <h2 className="mb-0">{product.title}</h2>
              <div
                style={{
                  fontSize: "1.8rem",
                  color: isFavorite(product.id) ? "#f25c48" : "#aaa",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
                onClick={() => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  isFavorite(product.id)
                    ? removeFavorite(product.id)
                    : addFavorite(product.id);
                }}
              >
                <FaHeart />
              </div>
            </div>

            <p className="mb-3">{product.description}</p>
            <p className="mb-2"><strong>Kaina:</strong> {product.price} €</p>
            <p className="mb-2"><strong>Galia:</strong> {product.power}</p>
            <p className="mb-2"><strong>Kategorija:</strong> {product.category}</p>
            <p className="mb-4 text-muted" style={{ fontSize: "0.95rem" }}>
              Prekei taikoma 12 mėnesių garantija bei 30 dienų prekių grąžinimo galimybė.
            </p>

            {productColors.length > 0 && (
              <div className="mb-4">
                <p className="mb-2"><strong>Pasirinkite spalvą:</strong></p>
                <div className="d-flex flex-wrap gap-2">
                  {productColors.map((color, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`btn-color ${selectedColor === color ? 'active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="d-flex gap-3 flex-wrap align-items-center mb-2">
              <button
                className="btn-main px-4"
                onClick={addToCart}
              >
                {quantityInCart > 0 ? `Pridėta (${quantityInCart} vnt.)` : 'Į krepšelį'}
              </button>

              <button
                className="btn-secondary px-4"
                onClick={() => navigate("/products")}
              >
                Grįžti į katalogą
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Related Products */}
      {relatedProducts.length > 0 && (
        <div className="container">
          <section className="related-products mt-5">
            <h4 className="mb-4">Jums taip pat gali patikti</h4>
            <div className="row">
              {relatedProducts.map((item) => (
                <div
                  key={item.id}
                  className="col-md-3 mb-4"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <div className="card h-100 shadow-sm border-0">
                    <img
                      src={item.images ? JSON.parse(item.images)[0] : ""}
                      className="card-img-top"
                      alt={item.title}
                      style={{ height: "220px", objectFit: "cover" }}
                    />
                    <div className="card-body text-center d-flex flex-column">
                      <h6 className="card-title mb-2">{item.title}</h6>
                      <p className="fw-bold mb-3">{item.price} €</p>
                      <button
                        className="btn-main mt-auto"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${item.id}`);
                        }}
                      >
                        Peržiūrėti
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ✅ Modal */}
      {showModal && (
        <div className="modal show fade" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Produktas pridėtas į krepšelį</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <p>{product.title} sėkmingai pridėta į krepšelį!</p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Tęsti apsipirkimą
                </button>
                <button
                  className="btn-main"
                  onClick={() => navigate("/cart")}
                >
                  Eiti į krepšelį
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProductDetails;
