import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext'; // ← PRIDĖTA
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { FaShoppingCart } from 'react-icons/fa';
import '../styles/topbar.css';

function Topbar() {
  const { user, logout } = useAuth();
  const { cart, fetchCart } = useCart(); // ← PRIDĖTA
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('Visos kategorijos');
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // Kai user keičiasi — užkraunam krepšelį
  useEffect(() => {
    fetchCart();
  }, [user]);

  // Užkraunam produktus autocomplete'ui
  useEffect(() => {
    fetch("http://localhost:3000/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Produktų klaida:", err));
  }, []);

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );
  const totalItems = cart.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/products?category=${category}&search=${encodeURIComponent(searchTerm)}`);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.length >= 2) {
      const matches = products
        .filter((p) => p.title.toLowerCase().includes(value.toLowerCase()))
        .slice(0, 5);
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (title) => {
    setSearchTerm(title);
    setSuggestions([]);
    navigate(`/products?category=${category}&search=${encodeURIComponent(title)}`);
  };

  return (
    <div className="topbar">
      <div className="container d-flex align-items-center justify-content-between py-2">

        {/* Logo */}
        <div style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <img
            src={logo}
            alt="Logo"
            style={{ height: '60px', width: '70px' }}
          />
        </div>

        {/* Paieška + kategorijos */}
        <form 
          className="input-group w-50"
          onSubmit={handleSearch}
          style={{ position: 'relative' }}
        >
          <input
            type="text"
            className="form-control"
            placeholder="Ieškoti prekių..."
            value={searchTerm}
            onChange={handleSearchChange}
          />

          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Visos kategorijos</option>
            <option>Bluetooth</option>
            <option>Wi-Fi</option>
            <option>Nešiojama</option>
            <option>Namų</option>
          </select>

          <button type="submit" className="btn btn-search">
            Ieškoti
          </button>

          {/* Autocomplete suggestions */}
          {suggestions.length > 0 && (
            <ul className="list-group autocomplete-suggestions w-100">
              {suggestions.map((sug) => (
                <li
                  key={sug.id}
                  className="list-group-item list-group-item-action"
                  onClick={() => handleSuggestionClick(sug.title)}
                >
                  {sug.title}
                </li>
              ))}
            </ul>
          )}
        </form>

        {/* Krepšelis + Prisijungti / Atsijungti */}
        <div className="d-flex align-items-center gap-4">

          {/* Krepšelis — tik kai prisijungęs */}
          {user && (
            <div 
              className="d-flex align-items-center"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate('/cart')}
            >
              <FaShoppingCart className="me-1" size={18} />
              <span className="badge bg-danger me-2">{totalItems}</span>
              <strong>{totalPrice.toFixed(2)} €</strong>
            </div>
          )}

          {/* Prisijungti / Atsijungti */}
          {user ? (
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: '0.9rem' }}>
                Prisijungęs kaip: <strong>{user.name}</strong>
              </span>
              <button 
                className="btn btn-auth btn-sm"
                onClick={handleLogout}
              >
                Atsijungti
              </button>
            </div>
          ) : (
            <button 
              className="btn btn-auth btn-sm"
              onClick={() => navigate('/login')}
            >
              Prisijungti
            </button>
          )}

        </div>

      </div>
    </div>
  );
}

export default Topbar;
