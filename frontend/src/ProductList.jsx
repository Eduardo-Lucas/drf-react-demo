import { useEffect, useState } from "react";
import { api } from "./api";

export default function ProductList({ onLogout }) {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await api.createProduct({ name, price, stock: Number(stock) });
      setName("");
      setPrice("");
      setStock("");
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2>Products</h2>
        <button onClick={onLogout}>Log out</button>
      </div>

      <form onSubmit={handleCreate} style={styles.form}>
        <input
          placeholder="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          placeholder="price"
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <input
          placeholder="stock"
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          required
        />
        <button type="submit">Add</button>
      </form>

      {error && <p style={styles.error}>{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>No products yet. Add one above.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th align="left">Name</th>
              <th align="left">Price</th>
              <th align="left">Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.price}</td>
                <td>{p.stock}</td>
                <td>
                  <button onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 560, margin: "40px auto", fontFamily: "sans-serif" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  form: { display: "flex", gap: 8, margin: "16px 0" },
  error: { color: "crimson" },
  table: { width: "100%", borderCollapse: "collapse" },
};
