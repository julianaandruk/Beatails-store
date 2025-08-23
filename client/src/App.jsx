import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
import Navbar from "./components/Navbar";
import Topbar from "./components/Topbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import MyOrders from "./pages/MyOrders";
import { AuthProvider } from "./context/AuthContext";
import AdminLogin from './pages/AdminLogin';
import AllOrders from "./pages/AllOrders";
import Footer from "./components/Footer";
import ProductDetails from './pages/ProductDetails';
import Favorites from './pages/Favorites';
import { FavoritesProvider } from './context/FavoritesContext';
import ConfirmOrder from './pages/ConfirmOrder';
import Contacts from './pages/Contacts';
import { CartProvider } from './context/CartContext';  // ← PRIDĖTA!

function App() {
  return (
    <AuthProvider>
      <CartProvider> {/* ← PRIDĖTA */}
        <FavoritesProvider>
          <Router>
            <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>

              {/* Viršuje Topbar + Navbar */}
              <Topbar />
              <Navbar />

              <main style={{ flex: "1 0 auto" }}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/confirm" element={<ConfirmOrder />} />
                  <Route path="/success" element={<Success />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/orders" element={<MyOrders />} />
                  <Route path="/admin-login" element={<AdminLogin />} />
                  <Route path="/admin-orders" element={<AllOrders />} />
                  <Route path="/product/:id" element={<ProductDetails />} />
                  <Route path="/favorites" element={<Favorites />} />
                  <Route path="/contacts" element={<Contacts />} />
                </Routes>
              </main>

              <Footer />
            </div>
          </Router>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
