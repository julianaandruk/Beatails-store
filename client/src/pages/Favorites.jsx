import { useFavorites } from "../context/FavoritesContext";
import { useNavigate } from "react-router-dom";
import "../styles/favorites.css";

function Favorites() {
  const { favorites, removeFavorite } = useFavorites();
  const navigate = useNavigate();

  if (favorites.length === 0) {
    return <p className="text-center mt-5">Neturite mėgstamiausių prekių.</p>;
  }

  return (
    <div className="container mt-4 favorites-page">
      <h2 className="mb-4 section-title">Mano mėgstamiausios prekės</h2>

      <div className="row">
        {favorites.map(product => {
          const productImages = product.images ? JSON.parse(product.images) : [];
          const firstImage = productImages.length > 0 ? productImages[0] : "/placeholder.jpg";

          return (
            <div className="col-md-4 mb-4" key={product.id}>
              <div
                className="card favorite-card h-100"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <img 
                  src={firstImage} 
                  className="card-img-top product-img" 
                  alt={product.title} 
                />

                <div className="card-body d-flex flex-column">
                  <h5 className="card-title mb-2">{product.title}</h5>
                  <p className="card-text mb-2 text-muted">{product.description}</p>
                  <p className="fw-bold mb-3">{product.price} €</p>

                  <button
                    className="btn-secondary mt-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFavorite(product.id);
                    }}
                  >
                    Pašalinti iš mėgstamiausių
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Favorites;
