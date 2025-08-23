import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        login(data.user, data.token);
        setMessage("Prisijungta!");
        navigate("/products");
      } else {
        setMessage(data.error || "Blogi duomenys");
      }
    } catch (err) {
      setMessage("Serverio klaida.");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: "85vh" }}>
      <div 
        className="card shadow-lg p-4" 
        style={{ 
          width: "100%", 
          maxWidth: "450px", 
          borderRadius: "20px" 
        }}
      >
        <h3 
          className="text-center mb-4" 
          style={{ color: "#333", fontWeight: "700" }}
        >
          Prisijungimas
        </h3>

        <form onSubmit={handleLogin}>
          <input
            className="form-control mb-3"
            name="email"
            type="email"
            placeholder="El. paštas"
            onChange={handleChange}
            required
          />
          <input
            className="form-control mb-3"
            name="password"
            type="password"
            placeholder="Slaptažodis"
            onChange={handleChange}
            required
          />
          <button 
            className="btn w-100 mb-3" 
            style={{
              backgroundColor: "#f25c48",
              color: "#fff",
              fontWeight: "600",
              border: "none",
              padding: "10px",
              borderRadius: "6px"
            }}
          >
            Prisijungti
          </button>
        </form>

        <div className="text-center mt-2" style={{ color: "#333" }}>
          <span>Dar neturi paskyros?{" "}
            <Link to="/register" style={{ color: "#f25c48", fontWeight: "600", textDecoration: "none" }}>
              Registruotis
            </Link>
          </span>
        </div>

        {message && (
          <div className="alert alert-info mt-3 text-center">{message}</div>
        )}
      </div>
    </div>
  );
}

export default Login;
