import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CreatableSelect from "react-select/creatable";
import "../styles/admin.css";

function Admin() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    title: "",
    price: "",
    description: "",
    power: "",
    category: "",
    color: [],
    images: [],
  });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [colorOptions, setColorOptions] = useState([
    { value: "Juoda", label: "Juoda" },
    { value: "Balta", label: "Balta" },
    { value: "Raudona", label: "Raudona" },
    { value: "Mėlyna", label: "Mėlyna" },
    { value: "Pilka", label: "Pilka" },
    { value: "Žalia", label: "Žalia" },
  ]);

  useEffect(() => {
    if (!token) navigate("/admin-login");
    fetchProducts();
  }, [token, navigate]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/products");
      const data = await res.json();
      setProducts(data);
    } catch {
      setMessage("❌ Nepavyko gauti produktų.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpload = () => {
    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: "dqu0umpxj",
        uploadPreset: "Beatails",
        multiple: true,
        maxFiles: 5,
      },
      (error, result) => {
        if (!error && result && result.event === "success") {
          setForm((prev) => ({
            ...prev,
            images: [...prev.images, result.info.secure_url],
          }));
        }
      }
    );
    widget.open();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const productData = {
      ...form,
      color: JSON.stringify(form.color),
      images: form.images,
    };

    try {
      const res = await fetch("http://localhost:3000/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      if (res.ok) {
        setMessage("✅ Prekė pridėta!");
        updateColorOptions(form.color);
        setForm({
          title: "",
          price: "",
          description: "",
          power: "",
          category: "",
          color: [],
          images: [],
        });
        fetchProducts();
      } else {
        setMessage("❌ Klaida kuriant prekę.");
      }
    } catch {
      setMessage("❌ Klaida siunčiant duomenis.");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`http://localhost:3000/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMessage("✅ Prekė ištrinta.");
        fetchProducts();
      } else {
        setMessage("❌ Klaida trinant.");
      }
    } catch {
      setMessage("❌ Klaida trinant.");
    }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditForm({
      title: product.title,
      price: product.price,
      description: product.description || "",
      power: product.power || "",
      category: product.category || "",
      color: product.color ? JSON.parse(product.color) : [],
      images: product.images ? JSON.parse(product.images) : [],
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditUpload = () => {
    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: "dqu0umpxj",
        uploadPreset: "Beatails",
        multiple: true,
        maxFiles: 5,
      },
      (error, result) => {
        if (!error && result && result.event === "success") {
          setEditForm((prev) => ({
            ...prev,
            images: [...prev.images, result.info.secure_url],
          }));
        }
      }
    );
    widget.open();
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const productData = {
      ...editForm,
      color: JSON.stringify(editForm.color),
      images: editForm.images,
    };

    try {
      const res = await fetch(`http://localhost:3000/api/products/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      if (res.ok) {
        setMessage("✅ Produktas atnaujintas!");
        updateColorOptions(editForm.color);
        setEditingId(null);
        setEditForm(null);
        fetchProducts();
      } else {
        setMessage("❌ Nepavyko atnaujinti.");
      }
    } catch {
      setMessage("❌ Klaida atnaujinant.");
    }
  };

  const updateColorOptions = (newColors) => {
    const allColors = [...colorOptions];
    newColors.forEach((color) => {
      if (!allColors.find((opt) => opt.value === color)) {
        allColors.push({ value: color, label: color });
      }
    });
    setColorOptions(allColors);
  };

  return (
    <div className="admin-container container mt-4">
      <h2 className="mb-4">Admino panelė</h2>

      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleCreate} className="admin-form">
        <h5>Pridėti naują prekę</h5>

        <div className="row mb-3">
          <div className="col-md-4 mb-2">
            <label className="form-label">Pavadinimas</label>
            <input className="form-control" name="title" value={form.title} onChange={handleChange} required />
          </div>
          <div className="col-md-4 mb-2">
            <label className="form-label">Kaina</label>
            <input className="form-control" name="price" type="number" value={form.price} onChange={handleChange} required />
          </div>
          <div className="col-md-4 mb-2">
            <label className="form-label">Galia</label>
            <input className="form-control" name="power" value={form.power} onChange={handleChange} />
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-md-6 mb-2">
            <label className="form-label">Kategorija</label>
            <input className="form-control" name="category" value={form.category} onChange={handleChange} />
          </div>
          <div className="col-md-6 mb-2">
            <label className="form-label">Spalvos</label>
            <CreatableSelect
              isMulti
              options={colorOptions}
              value={form.color.map((c) => ({ value: c, label: c }))}
              onChange={(selectedOptions) =>
                setForm((prev) => ({
                  ...prev,
                  color: selectedOptions.map((opt) => opt.value),
                }))
              }
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Aprašymas</label>
          <textarea className="form-control" name="description" value={form.description} onChange={handleChange} rows="3" />
        </div>

        <div className="mb-3">
          <label className="form-label">Nuotraukos</label>
          <div className="mb-2">
            <button type="button" className="admin-upload-btn btn btn-secondary" onClick={handleUpload}>
              Įkelti nuotraukas
            </button>
          </div>
          <div className="admin-images">
            {form.images.map((url, idx) => (
              <img key={idx} src={url} alt="Uploaded" className="admin-image-thumb" />
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-success">
          Pridėti prekę
        </button>
      </form>

      <div className="row">
        {products.map((product) => {
          const productImages = product.images ? JSON.parse(product.images) : [];
          const productColors = product.color ? JSON.parse(product.color) : [];

          return (
            <div key={product.id} className="col-md-4 mb-4">
              <div className={`admin-product-card ${editingId === product.id ? "editing" : ""}`}>
                {editingId === product.id ? (
                  <form onSubmit={handleEditSubmit}>
                    <label className="form-label">Pavadinimas</label>
                    <input className="form-control mb-2" name="title" value={editForm.title} onChange={handleEditChange} required />
                    <label className="form-label">Kaina</label>
                    <input className="form-control mb-2" name="price" type="number" value={editForm.price} onChange={handleEditChange} required />
                    <label className="form-label">Galia</label>
                    <input className="form-control mb-2" name="power" value={editForm.power} onChange={handleEditChange} />
                    <label className="form-label">Kategorija</label>
                    <input className="form-control mb-2" name="category" value={editForm.category} onChange={handleEditChange} />
                    <label className="form-label">Spalvos</label>
                    <CreatableSelect
                      isMulti
                      options={colorOptions}
                      value={editForm.color.map((c) => ({ value: c, label: c }))}
                      onChange={(selectedOptions) =>
                        setEditForm((prev) => ({
                          ...prev,
                          color: selectedOptions.map((opt) => opt.value),
                        }))
                      }
                    />
                    <label className="form-label mt-2">Aprašymas</label>
                    <textarea className="form-control mb-2" name="description" value={editForm.description} onChange={handleEditChange} rows="2" />
                    <label className="form-label">Nuotraukos</label>
                    <div className="mb-2">
                      <button type="button" className="admin-upload-btn btn btn-secondary" onClick={handleEditUpload}>
                        Įkelti nuotraukas
                      </button>
                    </div>
                    <div className="admin-images mb-3">
                      {editForm.images.map((url, idx) => (
                        <img key={idx} src={url} alt="Uploaded" className="admin-image-thumb" />
                      ))}
                    </div>
                    <div className="d-flex gap-2">
                      <button type="submit" className="admin-btn-save btn flex-grow-1">💾 Išsaugoti</button>
                      <button type="button" className="admin-btn-cancel btn flex-grow-1" onClick={() => setEditingId(null)}>Atšaukti</button>
                    </div>
                  </form>
                ) : (
                  <>
                    {productImages.length > 0 && (
                      <img src={productImages[0]} alt={product.title} className="img-fluid mb-3" style={{ maxHeight: "180px", objectFit: "contain" }} />
                    )}
                    <h5>{product.title}</h5>
                    <p>{product.category}</p>
                    <p>Spalvos: {productColors.join(", ")}</p>
                    <p className="fw-bold">{product.price} €</p>
                    <p>Galia: {product.power}</p>
                    <p>{product.description}</p>
                    <div className="d-flex gap-2 mt-3">
                      <button className="btn btn-warning flex-grow-1" onClick={() => startEdit(product)}>
                        Redaguoti
                      </button>
                      <button className="btn btn-danger flex-grow-1" onClick={() => handleDelete(product.id)}>
                        Trinti
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Admin;
