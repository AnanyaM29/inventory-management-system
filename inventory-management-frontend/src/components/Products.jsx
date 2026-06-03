import { useEffect, useState } from "react";
import api from "../services/api";

function Products() {
    const [products, setProducts] = useState([]);
    const [productName, setProductName] = useState("");
    const [sku, setSku] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");
    const [editingId, setEditingId] = useState(null);
    
    const [fieldErrors, setFieldErrors] = useState({});
    const [globalError, setGlobalError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(""), 4000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    useEffect(() => {
        if (globalError) {
            const timer = setTimeout(() => setGlobalError(""), 5000);
            return () => clearTimeout(timer);
        }
    }, [globalError]);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const response = await api.get("/products");
            setProducts(Array.isArray(response.data) ? response.data : []);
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
            "Failed to load products."
        );
    }
}finally {
            setLoading(false);
        }
    };

    const clearForm = () => {
        setEditingId(null);
        setProductName("");
        setSku("");
        setPrice("");
        setStock("");
        setFieldErrors({});
    };

    const validateForm = () => {
        const errors = {};

        if (!productName || productName.trim() === "") {
            errors.productName = "Product Name is Mandatory!";
        }

        const skuRegex = /^[a-zA-Z0-9-]{3,20}$/;
        if (!sku || sku.trim() === "") {
            errors.sku = "SKU code is Mandatory!";
        } else if (!skuRegex.test(sku.trim())) {
            errors.sku = "Invalid SKU format (3-20 characters, letters/numbers/dashes only).";
        }

        const numPrice = Number(price);
        if (!price || price === "") {
            errors.price = "Price is Mandatory!";
        } else if (isNaN(numPrice) || numPrice <= 0) {
            errors.price = "Price must be a valid number greater than 0.";
        }

        const numStock = Number(stock);
        if (stock === "" || stock === undefined) {
            errors.stock = "Stock is Mandatory!.";
        } else if (isNaN(numStock) || numStock < 0 || !Number.isInteger(numStock)) {
            errors.stock = "Quantity must be a whole number (0 or greater).";
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleNameChange = (e) => {
        setProductName(e.target.value);
        if (fieldErrors.productName) setFieldErrors(prev => ({ ...prev, productName: "" }));
    };

    const handleSkuChange = (e) => {
        setSku(e.target.value);
        if (fieldErrors.sku) setFieldErrors(prev => ({ ...prev, sku: "" }));
    };

    const handlePriceChange = (e) => {
        setPrice(e.target.value);
        if (fieldErrors.price) setFieldErrors(prev => ({ ...prev, price: "" }));
    };

    const handleStockChange = (e) => {
        setStock(e.target.value);
        if (fieldErrors.stock) setFieldErrors(prev => ({ ...prev, stock: "" }));
    };

    const saveProduct = async (e) => {
        e.preventDefault();
        setGlobalError("");
        setFieldErrors({});
        setSuccess("");

        if (!validateForm()) return;

        const payload = {
            product_name: productName.trim(),
            sku: sku.trim().toUpperCase(),
            price: Number(price),
            quantity_in_stock: Number(stock)
        };

        try {
            if (editingId) {
                await api.put(`/products/${editingId}`, payload);
                setSuccess("Product updated successfully!");
            } else {
                await api.post("/products", payload);
                setSuccess("Product added to inventory catalog!");
            }
            clearForm();
            loadProducts();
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
            "Failed to save product."
        );
    }
}
    };

    const startEditing = (product) => {
        setFieldErrors({});
        setEditingId(product.id);
        setProductName(product.product_name);
        setSku(product.sku);
        setPrice(product.price);
        setStock(product.quantity_in_stock);
    };

    const deleteProduct = async (id) => {
        setGlobalError("");
        setSuccess("");
        try {
            await api.delete(`/products/${id}`);
            setSuccess("Product removed successfully.");
            loadProducts();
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
            "Failed to delete product."
        );
    }
}
    };

    return (
        <div style={{ position: "relative" }}>
            <h2 className="page-title">Products</h2>
            
            {/*notifications*/}
            <div style={{ position: "fixed", top: "20px", right: "20px", zIndex: 1000, display: "flex", flexDirection: "column", gap: "10px" }}>
                {globalError && (
                    <div className="error-msg" style={{ display: "flex", alignItems: "center", gap: "8px", background: "#ffebee", color: "#c62828", padding: "16px 24px", borderRadius: "6px", fontWeight: "500", borderLeft: "6px solid #c62828", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                        <span>⚠️</span> {globalError}
                    </div>
                )}
                {success && (
                    <div className="success-msg" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#2e7d32", backgroundColor: "#e8f5e9", padding: "16px 24px", borderRadius: "6px", fontWeight: "500", borderLeft: "6px solid #2e7d32", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                        <span>✅</span> {success}
                    </div>
                )}
            </div>

            {/* form */}
            <div className="card">
                <h3>{editingId ? "Update Product" : "Add Product"}</h3>
                <form className="form-inline" onSubmit={saveProduct} noValidate style={{ alignItems: "flex-start" }}>
                    
                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Product Name</label>
                        <input 
                            value={productName} 
                            onChange={handleNameChange} 
                            placeholder="Example Widget"
                            style={{ borderColor: fieldErrors.productName ? "#c62828" : "" }}
                        />
                        {fieldErrors.productName && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.productName}
                            </span>
                        )}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>SKU</label>
                        <input 
                            value={sku} 
                            onChange={handleSkuChange} 
                            placeholder="WDG-001"
                            style={{ borderColor: fieldErrors.sku ? "#c62828" : "" }}
                        />
                        {fieldErrors.sku && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.sku}
                            </span>
                        )}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Price</label>
                        <input 
                            type="number" 
                            step="0.01" 
                            value={price} 
                            onChange={handlePriceChange} 
                            placeholder="19.99"
                            style={{ borderColor: fieldErrors.price ? "#c62828" : "" }}
                        />
                        {fieldErrors.price && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.price}
                            </span>
                        )}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Quantity In Stock</label>
                        <input 
                            type="number" 
                            value={stock} 
                            onChange={handleStockChange} 
                            placeholder="100"
                            style={{ borderColor: fieldErrors.stock ? "#c62828" : "" }}
                        />
                        {fieldErrors.stock && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.stock}
                            </span>
                        )}
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginTop: "30px" }}>
                        <button type="submit" className="btn-primary">
                            {editingId ? "Update" : "Save"}
                        </button>
                        
                            <button type="button" className="btn-secondary" onClick={clearForm}>
                                Reset
                            </button>
                        
                    </div>
                </form>
            </div>

            {/*table*/}
            <div className="table-container">
                {loading ? <p style={{ padding: 20 }}>Loading products matrix...</p> : (
                    <table>
                        <thead>
                            <tr>
                                <th style={{ width: "70px" }}>S.No</th> {/* Changed from database ID */}
                                <th>Product Name</th>
                                <th>SKU</th>
                                <th>Price</th>
                                <th>Quantity In Stock</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: "center", color: "#888", padding: "20px" }}>
                                        No products listed in catalog inventory.
                                    </td>
                                </tr>
                            ) : (
                                products.map((product, index) => (
                                    <tr key={product.id}>
                                        <td>{index + 1}</td> {/* Clean visual sequential order */}
                                        <td><strong>{product.product_name}</strong></td>
                                        <td><code style={{ background: "#f4f4f4", padding: "2px 6px", borderRadius: "4px" }}>{product.sku}</code></td>
                                        <td>₹{Number(product.price).toFixed(2)}</td>
                                        <td>{product.quantity_in_stock}</td>
                                      <td style={{ textAlign: "right" }}>
    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", alignItems: "center" }}>
        <button 
            className="btn-secondary" 
            style={{ padding: "5px 10px" }} 
            onClick={() => startEditing(product)}
        >
            Edit
        </button>
        <button 
            className="btn-danger" 
            style={{ padding: "5px 10px" }} 
            onClick={() => deleteProduct(product.id)}
        >
            Delete
        </button>
    </div>
</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Products;