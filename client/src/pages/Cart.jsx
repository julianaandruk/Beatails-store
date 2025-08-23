import { useCart } from "../context/CartContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import '../styles/cart.css';


function Cart() {
  const { cart, fetchCart } = useCart();
  const [delivery, setDelivery] = useState("courier");
  const [comment, setComment] = useState("");
  const [address, setAddress] = useState("");
  const [postOffice, setPostOffice] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const addQuantity = async (productId, color) => {
    const item = cart.find((item) => item.id === productId && item.color === color);
    const newQty = (item.quantity || 1) + 1;

    await fetch(`http://localhost:3000/api/cart/${productId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity: newQty, color }),
    });

    fetchCart();
  };

  const subtractQuantity = async (productId, color) => {
    const item = cart.find((item) => item.id === productId && item.color === color);
    const newQty = Math.max(1, (item.quantity || 1) - 1);

    await fetch(`http://localhost:3000/api/cart/${productId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity: newQty, color }),
    });

    fetchCart();
  };

  const removeItem = async (productId, color) => {
    await fetch(`http://localhost:3000/api/cart/${productId}/${encodeURIComponent(color)}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchCart();
  };

  const clearCart = async () => {
    await fetch("http://localhost:3000/api/cart", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchCart();
  };

  const getDeliveryCost = () => {
    switch (delivery) {
      case "courier": return 4.99;
      case "post": return 2.99;
      case "pickup": return 0;
      default: return 0;
    }
  };

  const deliveryCost = getDeliveryCost();
  const totalProducts = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );
  const grandTotal = totalProducts + deliveryCost;

  const handleGoToConfirm = () => {
    if (delivery === "courier" && (!address || !address.toLowerCase().includes("lietuv"))) {
      setMessage("Įveskite galiojantį adresą Lietuvoje.");
      return;
    }

    if (delivery === "post" && !postOffice) {
      setMessage("Pasirinkite paštomatą.");
      return;
    }

    localStorage.setItem("deliveryMethod", delivery);
    localStorage.setItem("orderAddress", address);
    localStorage.setItem("orderPostOffice", postOffice);
    localStorage.setItem("orderComment", comment);

    navigate("/confirm");
  };

  return (
    <div className="container mt-5 cart-page">
      <h2 className="mb-4">Tavo krepšelis</h2>

      {message && <div className="alert alert-warning mt-3">{message}</div>}

      {cart.length === 0 ? (
        <p className="mt-3">Krepšelis tuščias.</p>
      ) : (
        <>
          <div className="d-flex flex-column gap-3 mb-4">
            {cart.map((item) => {
              const productImages = item.images ? JSON.parse(item.images) : [];
              const firstImage = productImages.length > 0 ? productImages[0] : "/placeholder.jpg";

              return (
                <div
                  className="card shadow-sm p-3 d-flex flex-row align-items-center"
                  key={`${item.id}-${item.color}`}
                >
                  <img
                    src={firstImage}
                    alt={item.title}
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      marginRight: "20px",
                    }}
                  />
                  <div className="flex-grow-1">
                    <h5 className="mb-2">{item.title}</h5>
                    <p className="mb-1 text-muted">
                      Spalva: <strong>{item.color}</strong>
                    </p>
                    <p className="mb-1">
                      Kaina: <strong>{item.price} €</strong>
                    </p>
                    <p className="mb-1">
                      Tarpinė suma:{" "}
                      <strong>
                        {(item.price * (item.quantity || 1)).toFixed(2)} €
                      </strong>
                    </p>
                    <div className="d-flex align-items-center mt-2">
                      <button
                        className="btn btn-outline-secondary btn-sm px-3 me-2"
                        onClick={() => subtractQuantity(item.id, item.color)}
                      >
                        -
                      </button>
                      <span>{item.quantity || 1}</span>
                      <button
                        className="btn btn-outline-secondary btn-sm px-3 ms-2"
                        onClick={() => addQuantity(item.id, item.color)}
                      >
                        +
                      </button>
                      <button
                        className="btn btn-danger btn-sm ms-4"
                        onClick={() => removeItem(item.id, item.color)}
                      >
                        Šalinti
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout blokas */}
          <div className="mt-5 p-4 border rounded shadow-sm bg-light">
            <h4 className="mb-3">Pristatymas</h4>
            <select
              className="form-select mb-3"
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
            >
              <option value="courier">Kurjeris (+4.99 €)</option>
              <option value="post">Paštomatas (+2.99 €)</option>
              <option value="pickup">Atsiėmimas vietoje (nemokamai)</option>
            </select>

            {delivery === "courier" && (
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Įveskite adresą (tik Lietuvoje)"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            )}

            {delivery === "post" && (
              <div className="mb-3">
                <select
                  className="form-select"
                  value={postOffice}
                  onChange={(e) => setPostOffice(e.target.value)}
                >
                  <option value="">-- Pasirinkite paštomatą --</option>
                  <option value="Vilnius Akropolis">Vilnius Akropolis</option>
                  <option value="Vilnius Panorama">Vilnius Panorama</option>
                  <option value="Kaunas Mega">Kaunas Mega</option>
                  <option value="Kaunas Urmas">Kaunas Urmas</option>
                  <option value="Klaipėda Akropolis">Klaipėda Akropolis</option>
                  <option value="Šiauliai Tilžė">Šiauliai Tilžė</option>
                  <option value="Panevėžys RYO">Panevėžys RYO</option>
                </select>
              </div>
            )}

            {delivery === "pickup" && (
              <p className="text-muted">
                Atsiimsite adresu: <strong>Gedimino pr. 55, Vilnius</strong>
              </p>
            )}

            <div className="mb-3">
              <textarea
                className="form-control"
                placeholder="Komentaras (nebūtina)"
                rows="3"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              ></textarea>
            </div>

            <div className="mb-3">
              <p>
                Bendra prekių suma:{" "}
                <strong>{totalProducts.toFixed(2)} €</strong>
              </p>
              <p>
                Pristatymas: <strong>{deliveryCost.toFixed(2)} €</strong>
              </p>
              <h4 className="fw-bold">
                Galutinė suma: {grandTotal.toFixed(2)} €
              </h4>
            </div>

            <div className="d-flex flex-wrap gap-3">
              <button
                className="btn btn-brown px-4"
                onClick={handleGoToConfirm}
                disabled={loading}
              >
                {loading ? "Palaukite..." : "Tęsti "}
              </button>
              <button
                className="btn btn-outline-danger px-4"
                onClick={clearCart}
              >
                Ištuštinti krepšelį
              </button>
              <button
                className="btn btn-outline-secondary px-4"
                onClick={() => navigate("/products")}
              >
                Grįžti į katalogą
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
