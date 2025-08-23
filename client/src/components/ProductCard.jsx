function ProductCard({ product, onAddToCart }) {
    return (
      <div className="card h-100 shadow-sm">
        <img
          src={`http://localhost:3000/uploads/${product.image}`}
          className="card-img-top"
          alt={product.title}
          style={{ objectFit: "cover", height: "200px" }}
        />
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{product.title}</h5>
          <p className="card-text">{product.description}</p>
          <div className="mt-auto d-flex justify-content-between align-items-center">
            <span className="fw-bold">{product.price.toFixed(2)} €</span>
            <button
              className="btn btn-outline-primary"
              onClick={() => onAddToCart(product)}
            >
              Į krepšelį
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  export default ProductCard;
  