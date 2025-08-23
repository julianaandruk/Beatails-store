import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:3000/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      navigate("/admin");
    } else {
      alert("Neteisingi prisijungimo duomenys");
    }
  };

  return (
    <div className="container mt-5">
      <h2>🔐 Admin prisijungimas</h2>
      <form onSubmit={handleLogin}>
        <input type="email" placeholder="El. paštas" className="form-control mb-2" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Slaptažodis" className="form-control mb-2" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="btn btn-primary">Prisijungti</button>
      </form>
    </div>
  );
}

export default AdminLogin;
