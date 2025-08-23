import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Checkout() {
  const navigate = useNavigate();
  const { cart } = useCart();

  const [delivery, setDelivery] = useState("courier");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const savedDelivery = localStorage.getItem("deliveryMethod") || "courier";
    const savedComment = localStorage.getItem("orderComment") || "";

    setDelivery(savedDelivery);
    setComment(savedComment);
  }, [navigate]);

  const totalProducts = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  const deliveryCost =
    delivery === "courier" ? 4.99 :
    delivery === "post" ? 2.99 :
    0;

  const grandTotal = totalProducts + deliveryCost;

  const handleCheckout = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart,
          deliveryMethod: delivery,
          deliveryCost,
          comment: comment,
        }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError("Nepavyko gauti Stripe nuorodos.");
      }
    } catch (err) {
      setError("Įvyko klaida mokėjimo metu.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container mt-5">
        <h2>🛒 Krepšelis tuščias</h2>
        <p>Grįžkite į produktų puslapį ir pridėkite prekių.</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4">🧾 Užsakymo apžvalga</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      {cart.map((item, index) => (
        <div key={index} className="d-flex justify-content-between border-bottom py-2">
          <span>
            {item.title} × {item.quantity}
          </span>
          <span>{(item.price * (item.quantity || 1)).toFixed(2)} €</span>
        </div>
      ))}

      <div className="mt-4">
        <h5>Pristatymo būdas:</h5>
        <p>
          {delivery === "courier" && "Kurjeris (+4.99 €)"}
          {delivery === "post" && "Paštomatas (+2.99 €)"}
          {delivery === "pickup" && "Atsiėmimas vietoje (nemokamai)"}
        </p>
      </div>

      {comment && (
        <div className="mt-2">
          <h5>Jūsų komentaras:</h5>
          <p>{comment}</p>
        </div>
      )}

      <div className="text-end fw-bold mt-4">
        <p>Prekių suma: {totalProducts.toFixed(2)} €</p>
        <p>Pristatymas: {deliveryCost.toFixed(2)} €</p>
        <h4>Galutinė suma: {grandTotal.toFixed(2)} €</h4>
      </div>

      <div className="text-end mt-3">
        <button
          className="btn btn-primary px-5"
          onClick={handleCheckout}
          disabled={loading}
        >
          {loading ? "Kraunama..." : "Apmokėti"}
        </button>
      </div>
    </div>
  );
}

export default Checkout;
