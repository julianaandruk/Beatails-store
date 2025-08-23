import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/myorders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const translateDelivery = (method) => {
    switch (method) {
      case "courier": return "Kurjeris";
      case "post": return "Paštomatas";
      case "pickup": return "Atsiėmimas vietoje";
      default: return method;
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:3000/api/orders/my", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (!res.ok) throw new Error("Nepavyko gauti užsakymų");
        return res.json();
      })
      .then(data => {
        const parsed = data.map(order => ({
          ...order,
          items: JSON.parse(order.items),
        }));
        setOrders(parsed);
      })
      .catch(err => setError(err.message || "Klaida"))
      .finally(() => setLoading(false));
  }, [navigate, token]);

  if (loading) return <div className="container px-4 mt-4">🔄 Kraunama...</div>;
  if (error) return <div className="container px-4 mt-4 text-danger">⚠️ {error}</div>;

  return (
    <div className="container px-4 mt-4 myorders-page">
      <h2 className="page-title">Mano užsakymai</h2>

      {orders.length === 0 ? (
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ minHeight: "40vh" }}
        >
          <p className="text-center">Neturite jokių užsakymų.</p>
        </div>
      ) : (
        <div className="row g-4">
          {orders.map((order, index) => (
            <div className="col-md-6 col-lg-4" key={order.id || index}>
              <div className="order-card">
                <div className="order-header">
                  Užsakymas {index + 1} – {new Date(order.createdAt).toLocaleString()}
                </div>

                <ul className="order-list">
                  {order.items.map((item, i) => (
                    <li className="order-item" key={i}>
                      <div>
                        {item.title} x {item.quantity}
                        <div className="text-muted" style={{ fontSize: "0.9rem" }}>
                          Spalva: {item.color || 'Nenurodyta'}
                        </div>
                      </div>
                      <div className="text-primary fw-bold">
                        {(item.price * (item.quantity || 1)).toFixed(2)} €
                      </div>
                    </li>
                  ))}

                  <li className="order-item">
                    <span className="order-label">Pristatymo būdas:</span>
                    <span>{translateDelivery(order.deliveryMethod)}</span>
                  </li>

                  {order.address && order.deliveryMethod === "courier" && (
                    <li className="order-item">
                      <span className="order-label">Adresas:</span>
                      <span>{order.address}</span>
                    </li>
                  )}

                  {order.postOffice && order.deliveryMethod === "post" && (
                    <li className="order-item">
                      <span className="order-label">Paštomatas:</span>
                      <span>{order.postOffice}</span>
                    </li>
                  )}

                  {order.comment && (
                    <li className="order-comment">
                      Komentaras: {order.comment}
                    </li>
                  )}
                </ul>

                <div className="order-footer">
                  Galutinė suma: {order.total?.toFixed(2)} €
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
