import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/myorders.css"; // Naudojam tą patį dizainą kaip MyOrders

function AllOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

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
      navigate("/admin-login");
      return;
    }

    fetch("http://localhost:3000/api/orders/all", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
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
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [navigate, token]);

  if (loading) return <div className="container px-4 mt-4">🔄 Kraunama...</div>;
  if (error) return <div className="container px-4 mt-4 text-danger">⚠️ {error}</div>;

  return (
    <div className="container px-4 mt-4">
      <h2 style={{ color: "#333", fontWeight: "700", marginBottom: "20px" }}>Visi užsakymai</h2>

      {orders.length === 0 ? (
        <p>Užsakymų nėra.</p>
      ) : (
        <div className="row g-4">
          {orders.map((order, index) => (
            <div className="col-md-6 col-lg-4" key={order.id || index}>
              <div className="order-card">
                <div className="order-header">
                  {order.userEmail} <br />
                  <small>{new Date(order.createdAt).toLocaleString()}</small>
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

export default AllOrders;
