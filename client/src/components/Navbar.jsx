import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

function Navbar() {
  const { user } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div className="container">

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-center" id="navbarNav">
          <ul className="navbar-nav gap-3">

            <li className="nav-item">
              <NavLink 
                to="/" 
                className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
              >
                Pagrindinis
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink 
                to="/products" 
                className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
              >
                Prekės
              </NavLink>
            </li>

            {user && (
              <>
                <li className="nav-item">
                  <NavLink 
                    to="/orders" 
                    className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
                  >
                    Mano užsakymai
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink 
                    to="/favorites" 
                    className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
                  >
                    Mėgstamiausi
                  </NavLink>
                </li>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <li className="nav-item">
                  <NavLink 
                    to="/admin" 
                    className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
                  >
                    Admin
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink 
                    to="/admin-orders" 
                    className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
                  >
                    Visi užsakymai
                  </NavLink>
                </li>
              </>
            )}

            <li className="nav-item">
              <NavLink 
                to="/contacts" 
                className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
              >
                Kontaktai
              </NavLink>
            </li>

          </ul>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
