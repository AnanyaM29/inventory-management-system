export default function OrderDetailsModal({ isOpen, order, onClose }) {
    if (!isOpen || !order) return null;

    return (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0, 0, 0, 0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000 }}>
            <div className="card" style={{ width: "450px", padding: "25px", background: "#fff", borderRadius: "8px", boxShadow: "0 4px 20px rgba(0,0,0,0.25)", position: "relative", boxSizing: "border-box" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #eee", paddingBottom: "12px", marginBottom: "15px" }}>
                    <h3 style={{ margin: 0, color: "#333" }}>📦 Order Summary</h3>
                    <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#888", marginLeft: "auto" }}>&times;</button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "14px", color: "#555" }}>
                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Order Database ID:</span>
                        <code style={{ background: "#f5f5f5", padding: "2px 6px", borderRadius: "4px" }}>#{order.id}</code>
                    </div>
                    
                    <hr style={{ border: 0, borderTop: "1px solid #f5f5f5", margin: "4px 0" }} />
                    
                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Customer Name:</span>
                        <span style={{ color: "#222", fontWeight: "500" }}>{order.customer?.full_name || "N/A"}</span>
                    </div>
                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Customer Email:</span>
                        <span>{order.customer?.email || "N/A"}</span>
                    </div>
                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Phone Reference:</span>
                        <span>{order.customer?.phone_number || "N/A"}</span>
                    </div>

                    <hr style={{ border: 0, borderTop: "1px solid #f5f5f5", margin: "4px 0" }} />

                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Product Name:</span>
                        <span style={{ color: "#1976d2", fontWeight: "bold" }}>{order.product?.product_name || "N/A"}</span>
                    </div>
                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Product SKU Code:</span>
                        <code style={{ background: "#f5f5f5", padding: "2px 6px", borderRadius: "4px" }}>{order.product?.sku || "N/A"}</code>
                    </div>
                    <div>
                        <span style={{ fontWeight: "bold", color: "#777", display: "inline-block", width: "130px" }}>Volume Purchased:</span>
                        <span style={{ color: "#333", fontWeight: "600" }}>{order.quantity_ordered} units</span>
                    </div>

                    <div style={{ background: "#f5f5f5", padding: "12px", borderRadius: "6px", display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                        <span style={{ fontWeight: "bold", color: "#333" }}>Total Billing Cost:</span>
                        <span style={{ color: "#2e7d32", fontWeight: "bold", fontSize: "18px" }}>₹{Number(order.total_amount).toFixed(2)}</span>
                    </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
                    <button className="btn-secondary" onClick={onClose} style={{ padding: "8px 16px" }}>
                        Close Window
                    </button>
                </div>
            </div>
        </div>
    );
}