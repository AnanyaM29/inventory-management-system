import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        setLoading(true);
        try {
            const response = await api.get("/dashboard");
            setData(response.data);
            setError("");
        } catch (err) {
    if (err.response?.data?.detail) {
        setError(err.response.data.detail);
    }
    else if (err.request) {
        setError(
            "Unable to connect to server. Please try again later."
        );
    }
    else {
        setError(
            "Failed to load dashboard statistics."
        );
    }

    console.error(err);
}finally {
            setLoading(false);
        }
    };

    if (loading) return <p>Loading Summary...</p>;
    if (error) return <div className="error-msg">{error}</div>;

    const lowStockProducts = data?.low_stock_products || [];

    return (
        <div>
            <h2 className="page-title">Dashboard</h2>
            
            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-label">Total Products</div>
                    <p className="metric-value">{data?.total_products ?? 0}</p>
                </div>
                <div className="metric-card">
                    <div className="metric-label">Total Customers</div>
                    <p className="metric-value">{data?.total_customers ?? 0}</p>
                </div>
                <div className="metric-card">
                    <div className="metric-label">Total Orders</div>
                    <p className="metric-value">{data?.total_orders ?? 0}</p>
                </div>
            </div>

            <div className="card">
                <h3>Low Stock Products</h3>
                {lowStockProducts.length === 0 ? (
                    <p style={{ color: "var(--success-text)" }}>All stock levels are optimal.</p>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>Quantity In Stock</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lowStockProducts.map(product => (
                                    <tr key={product.id}>
                                        <td>{product.product_name}</td>
                                        <td>
                                            <span className="badge-low-stock">
                                                {product.quantity_in_stock} remaining
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;