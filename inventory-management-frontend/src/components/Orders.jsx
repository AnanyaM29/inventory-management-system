import { useEffect, useState } from "react";
import api from "../services/api";
import OrderDetailsModal from "./OrderDetailsModal"; // 🎯 Import our brand new component

function Orders() {
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);

    const [customerId, setCustomerId] = useState("");
    const [productId, setProductId] = useState("");
    const [quantityOrdered, setQuantityOrdered] = useState(1);

    const [fieldErrors, setFieldErrors] = useState({});
    const [globalError, setGlobalError] = useState("");
    const [formSuccess, setFormSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (formSuccess) {
            const timer = setTimeout(() => setFormSuccess(""), 4000);
            return () => clearTimeout(timer);
        }
    }, [formSuccess]);

    useEffect(() => {
        if (globalError) {
            const timer = setTimeout(() => setGlobalError(""), 5000);
            return () => clearTimeout(timer);
        }
    }, [globalError]);

    useEffect(() => {
        loadPageData();
    }, []);

    const loadPageData = async () => {
        setLoading(true);
        try {
            const [ordersRes, customersRes, productsRes] = await Promise.all([
                api.get("/orders"),
                api.get("/customers"),
                api.get("/products")
            ]);

            setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
            setCustomers(Array.isArray(customersRes.data) ? customersRes.data : []);
            setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
        } catch (err) {
    if (err.response?.data?.detail) {
        setGlobalError(err.response.data.detail);
    }
    else if (err.request) {
        setGlobalError(
            "Unable to connect to server. Please try again later."
        );
    }
    else {
        setGlobalError(
            "Failed to load orders data."
        );
    }
} finally {
            setLoading(false);
        }
    };

    const clearForm = () => {
        setCustomerId("");
        setProductId("");
        setQuantityOrdered(1);
        setFieldErrors({});
    };

    const validateForm = () => {
        const errors = {};

        if (!customerId || customerId === "") {
            errors.customerId = "Customer is mandatory!";
        }

        let selectedProduct = null;
        if (!productId || productId === "") {
            errors.productId = "Product is mandatory!";
        } else {
            selectedProduct = products.find(p => p.id === Number(productId));
            if (!selectedProduct) {
                errors.productId = "The requested product profile does not exist.";
            }
        }

        const qty = Number(quantityOrdered);
        if (!quantityOrdered || quantityOrdered === "" || qty <= 0) {
            errors.quantityOrdered = "Quantity ordered must be at least 1 unit.";
        } else if (selectedProduct && qty > selectedProduct.quantity_in_stock) {
            errors.quantityOrdered = `Insufficient stock available. Maximum limit: ${selectedProduct.quantity_in_stock} units.`;
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleCustomerChange = (e) => {
        setCustomerId(e.target.value);
        if (fieldErrors.customerId) setFieldErrors(prev => ({ ...prev, customerId: "" }));
    };

    const handleProductChange = (e) => {
        setProductId(e.target.value);
        if (fieldErrors.productId || fieldErrors.quantityOrdered) {
            setFieldErrors(prev => ({ ...prev, productId: "", quantityOrdered: "" }));
        }
    };

    const handleQuantityChange = (e) => {
        setQuantityOrdered(e.target.value);
        if (fieldErrors.quantityOrdered) setFieldErrors(prev => ({ ...prev, quantityOrdered: "" }));
    };

    const saveOrder = async (e) => {
        e.preventDefault();
        setGlobalError("");
        setFieldErrors({});
        setFormSuccess("");

        if (!validateForm()) return;

        const payload = {
            customer_id: Number(customerId),
            product_id: Number(productId),
            quantity_ordered: Number(quantityOrdered)
        };

        try {
            await api.post("/orders", payload);
            clearForm();
            setFormSuccess("Order placed successfully and inventory updated!");
            loadPageData(); 
        } catch (err) {
    if (err.response?.status === 422) {
        const validationErrors = err.response.data?.detail;

        if (Array.isArray(validationErrors)) {
            setGlobalError(
                validationErrors
                    .map(error => error.msg)
                    .join(", ")
            );
        } else {
            setGlobalError("Validation failed.");
        }
    }
    else if (err.response?.data?.detail) {
        setGlobalError(err.response.data.detail);
    }
    else if (err.request) {
        setGlobalError(
            "Unable to connect to server. Please try again later."
        );
    }
    else {
        setGlobalError(
            "Failed to create order."
        );
    }
}
    };

    const openOrderDetails = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const closeDetailsModal = () => {
        setSelectedOrder(null);
        setShowModal(false);
    };

    return (
        <div style={{ position: "relative" }}>
            <h2 className="page-title">Orders</h2>
            
            {/* notifications*/}
            <div style={{ position: "fixed", top: "20px", right: "20px", zIndex: 1100, display: "flex", flexDirection: "column", gap: "10px" }}>
                {globalError && (
                    <div className="error-msg" style={{ display: "flex", alignItems: "center", gap: "8px", background: "#ffebee", color: "#c62828", padding: "16px 24px", borderRadius: "6px", fontWeight: "500", borderLeft: "6px solid #c62828", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                        <span>⚠️</span> {globalError}
                    </div>
                )}
                {formSuccess && (
                    <div className="success-msg" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#2e7d32", backgroundColor: "#e8f5e9", padding: "16px 24px", borderRadius: "6px", fontWeight: "500", borderLeft: "6px solid #2e7d32", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                        <span>✅</span> {formSuccess}
                    </div>
                )}
            </div>

            {/*form */}
            <div className="card">
                <h3>Add Order</h3>
                <form className="form-inline" onSubmit={saveOrder} noValidate style={{ alignItems: "flex-start" }}>
                    
                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Customer</label>
                        <select value={customerId} onChange={handleCustomerChange} style={{ borderColor: fieldErrors.customerId ? "#c62828" : "" }}>
                            <option value="">Choose Customer</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>{c.full_name}</option>
                            ))}
                        </select>
                        {fieldErrors.customerId && <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>{fieldErrors.customerId}</span>}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Product</label>
                        <select value={productId} onChange={handleProductChange} style={{ borderColor: fieldErrors.productId ? "#c62828" : "" }}>
                            <option value="">Choose Product</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id} disabled={p.quantity_in_stock <= 0}>
                                    {p.product_name} (₹{Number(p.price).toFixed(2)} - Stock: {p.quantity_in_stock})
                                </option>
                            ))}
                        </select>
                        {fieldErrors.productId && <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>{fieldErrors.productId}</span>}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Quantity</label>
                        <input type="number" value={quantityOrdered} onChange={handleQuantityChange} style={{ borderColor: fieldErrors.quantityOrdered ? "#c62828" : "" }} />
                        {fieldErrors.quantityOrdered && <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>{fieldErrors.quantityOrdered}</span>}
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginTop: "24px" }}>
                        <button type="submit" className="btn-primary">Save</button>
                          <button type="button" className="btn-secondary" onClick={clearForm}>
                                Reset
                            </button>
                    </div>
                </form>
            </div>

            {/*table */}
            <div className="table-container">
                {loading ? <p style={{ padding: 20 }}>Loading transaction logs...</p> : (
                    <table>
                        <thead>
                            <tr>
                                <th style={{ width: "70px" }}>S.No</th>
                                <th>Customer Name</th>
                                <th>Product Name</th>
                                <th>Quantity</th>
                                <th>Total Cost</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: "center", color: "#888", padding: "20px" }}>
                                        No order executions recorded in registry.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order, index) => (
                                    <tr key={order.id}>
                                        <td>{index + 1}</td> 
                                        <td>{order.customer?.full_name || <em style={{ color: "#999" }}>Deleted Customer</em>}</td>
                                        <td><strong style={{ color: "#1976d2" }}>{order.product?.product_name || <em style={{ color: "#999" }}>Deleted Product</em>}</strong></td>
                                        <td>{order.quantity_ordered} units</td>
                                        <td style={{ fontWeight: "bold" }}>₹{Number(order.total_amount).toFixed(2)}</td>
                                        <td style={{ textAlign: "right" }}>
                                            <button className="btn-secondary" style={{ padding: "5px 12px" }} onClick={() => openOrderDetails(order)}>
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <OrderDetailsModal 
                isOpen={showModal}
                order={selectedOrder}
                onClose={closeDetailsModal}
            />
        </div>
    );
}

export default Orders;