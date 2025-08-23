import { FaFacebookF, FaInstagram } from "react-icons/fa";
import logo from "../assets/logo.png";

function Footer() {
  return (
    <footer className="footer-gradient text-light pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row">

          {/* Kairėje: logotipas + soc ikonėlės */}
          <div className="col-md-4 mb-4 d-flex flex-column align-items-start justify-content-start">
            <img 
              src={logo} 
              alt="Beatails Logo" 
              style={{ maxWidth: '200px', height: 'auto' }} 
              className="mb-3" 
            />
            <div className="d-flex mb-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon me-4">
                <FaFacebookF />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon">
                <FaInstagram />
              </a>
            </div>
          </div>

          {/* Vidurys: informacija */}
          <div className="col-md-4 mb-4 d-flex flex-column align-items-center">
            <h5 className="fw-bold mb-3">Informacija</h5>
            <ul className="list-unstyled text-center">
              <li className="mb-2"><a href="#" className="text-light text-decoration-underline">Pirkimo sąlygos</a></li>
              <li className="mb-2"><a href="#" className="text-light text-decoration-underline">Pristatymo sąlygos</a></li>
              <li className="mb-2"><a href="#" className="text-light text-decoration-underline">Grąžinimo taisyklės</a></li>
              <li className="mb-2"><a href="#" className="text-light text-decoration-underline">Privatumo politika</a></li>
              <li className="mb-2"><a href="#" className="text-light text-decoration-underline">Apie mus</a></li>
            </ul>
          </div>

          {/* Kontaktai dešinėje */}
          <div className="col-md-4 mb-4 text-md-end text-center text-md-end">
            <h5 className="fw-bold mb-3">Kontaktai</h5>
            <p className="mb-1">UAB „BEATAILS“</p>
            <p className="mb-1">Įmonės kodas: 174921721</p>
            <p className="mb-1">PVM mokėtojo kodas: LT749217219</p>
            <p className="mb-1">Gedimino pr. 1, LT-05200 Vilnius</p>
            <p className="mb-1">Tel. nr.: +37064855934</p>
            <p className="mb-1">
              El. paštas: <a href="mailto:info@beatails.lt" className="text-light text-decoration-underline">info@beatails.lt</a>
            </p>
          </div>

        </div>

        <hr className="border-light my-4" />

        <div className="text-center text-light small">
          &copy; {new Date().getFullYear()} Beatails. Visos teisės saugomos.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
