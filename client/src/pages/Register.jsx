import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const nameRegex = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s'-]+$/;
    if (!nameRegex.test(form.name)) {
      setMessage("Vardas negali turėti skaičių ar netinkamų simbolių.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setMessage("Įveskite teisingą el. pašto adresą.");
      return;
    }

    if (form.password.length < 8) {
      setMessage("Slaptažodis turi būti bent 8 simbolių.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessage("Slaptažodžiai nesutampa.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Registracija sėkminga! Nukreipiama...");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setMessage(data.error || "Įvyko klaida");
      }
    } catch (err) {
      setMessage("Serverio klaida.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: "85vh" }}>
      <div 
        className="card shadow-lg p-4" 
        style={{ 
          width: "100%", 
          maxWidth: "500px", 
          borderRadius: "20px" 
        }}
      >
        <h3 
          className="text-center mb-4" 
          style={{ color: "#333", fontWeight: "700" }}
        >
          Registracija
        </h3>

        <form onSubmit={handleRegister}>
          <input 
            className="form-control mb-3" 
            name="name" 
            placeholder="Vardas" 
            onChange={handleChange} 
            required 
          />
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
          <input 
            className="form-control mb-3" 
            name="confirmPassword" 
            type="password" 
            placeholder="Pakartokite slaptažodį" 
            onChange={handleChange} 
            required 
          />
          <button 
            className="btn w-100 mb-3" 
            disabled={loading}
            style={{
              backgroundColor: "#f25c48",
              color: "#fff",
              fontWeight: "600",
              border: "none",
              padding: "10px",
              borderRadius: "6px"
            }}
          >
            {loading ? "Kraunama..." : "Registruotis"}
          </button>
        </form>

        <div className="text-center mt-2" style={{ color: "#333" }}>
          <span>Jau turi paskyrą?{" "}
            <Link to="/login" style={{ color: "#f25c48", fontWeight: "600", textDecoration: "none" }}>
              Prisijungti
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

export default Register;
