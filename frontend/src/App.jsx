import { useState } from "react";
import { isAuthenticated, api } from "./api";
import AuthForm from "./AuthForm";
import ProductList from "./ProductList";

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated());

  function handleLogout() {
    api.logout();
    setAuthed(false);
  }

  return authed ? (
    <ProductList onLogout={handleLogout} />
  ) : (
    <AuthForm onAuthenticated={() => setAuthed(true)} />
  );
}
