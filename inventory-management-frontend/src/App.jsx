import { useState } from "react";
import Dashboard from "./components/Dashboard";
import Products from "./components/Products";
import Customers from "./components/Customers";
import Orders from "./components/Orders";
import "./App.css";

function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div className="app-container">
      <nav className="sidebar">
        <h2>Inventory Management System</h2>
        <button 
          className={`nav-button ${page === "dashboard" ? "active" : ""}`} 
          onClick={() => setPage("dashboard")}
        >
          Dashboard
        </button>
        <button 
          className={`nav-button ${page === "products" ? "active" : ""}`} 
          onClick={() => setPage("products")}
        >
          Products
        </button>
        <button 
          className={`nav-button ${page === "customers" ? "active" : ""}`} 
          onClick={() => setPage("customers")}
        >
          Customers
        </button>
        <button 
          className={`nav-button ${page === "orders" ? "active" : ""}`} 
          onClick={() => setPage("orders")}
        >
          Orders
        </button>
      </nav>

      <main className="main-content">
        {page === "dashboard" && <Dashboard />}
        {page === "products" && <Products />}
        {page === "customers" && <Customers />}
        {page === "orders" && <Orders />}
      </main>
    </div>
  );
}

export default App;