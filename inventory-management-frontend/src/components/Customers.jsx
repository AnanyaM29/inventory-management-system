import { useEffect, useState } from "react";
import api from "../services/api";

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    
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
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        setLoading(true);
        try {
            const response = await api.get("/customers");
            setCustomers(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setGlobalError("Failed to fetch customers list from database.");
        } finally {
            setLoading(false);
        }
    };

    //reset handler
       const clearForm = () => {
        setFullName("");
        setEmail("");
        setPhone("");
        setFieldErrors({});
    };

    //validations
    const validateForm = () => {
        const errors = {};

        if (!fullName || fullName.trim() === "") {
            errors.fullName = "Name is Mandatory.";
        } else {
            const nameRegex = /^[a-zA-Z\s]{2,50}$/;
            if (!nameRegex.test(fullName.trim())) {
                errors.fullName = "Letters and spaces only, 2-50 characters.";
            }
        }

        if (!email || email.trim() === "") {
            errors.email = "Email is Mandatory.";
        } else {
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
            if (!emailRegex.test(email.trim())) {
                errors.email = "Enter a valid email address (e.g., name@domain.com).";
            }
        }

        if (!phone || phone.trim() === "") {
            errors.phone = "Phone Number is Mandatory";
        } else {
            const phoneRegex = /^[6-9]\d{9}$/; 
            if (!phoneRegex.test(phone.trim())) {
                errors.phone = "Enter a valid 10-digit mobile number starting with 6-9.";
            }
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleNameChange = (e) => {
        setFullName(e.target.value);
        if (fieldErrors.fullName) {
            setFieldErrors(prev => ({ ...prev, fullName: "" }));
        }
    };

    const handleEmailChange = (e) => {
        setEmail(e.target.value);
        if (fieldErrors.email) {
            setFieldErrors(prev => ({ ...prev, email: "" }));
        }
    };

    const handlePhoneChange = (e) => {
        setPhone(e.target.value);
        if (fieldErrors.phone) {
            setFieldErrors(prev => ({ ...prev, phone: "" }));
        }
    };

    // crud methods
    const createCustomer = async (e) => {
        e.preventDefault();
        setGlobalError("");
        setFieldErrors({});
        setSuccess("");

        if (!validateForm()) return;

        try {
            await api.post("/customers", {
                full_name: fullName.trim(),
                email: email.trim(),
                phone_number: phone.trim()
            });
            
            setFullName("");
            setEmail("");
            setPhone("");
            setSuccess("Customer profile created successfully!");
            loadCustomers();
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
            "Could not create customer record."
        );
    }
}
    };

    const deleteCustomer = async (id) => {
        setGlobalError("");
        setSuccess("");
        try {
            await api.delete(`/customers/${id}`);
            setSuccess("Customer account successfully removed.");
            loadCustomers();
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
            "Could not complete customer deletion."
        );
    }
}
    };

    return (
        <div style={{ position: "relative" }}>
            <h2 className="page-title">Customers</h2>
            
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

            <div className="card">
                <h3>Add Customer</h3>
                
                <form className="form-inline" onSubmit={createCustomer} noValidate style={{ alignItems: "flex-start" }}>
                    
                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Full Name</label>
                        <input 
                            value={fullName} 
                            onChange={handleNameChange} 
                            placeholder="John Doe"
                            style={{ borderColor: fieldErrors.fullName ? "#c62828" : "" }}
                        />
                        {fieldErrors.fullName && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.fullName}
                            </span>
                        )}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Email Address</label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={handleEmailChange} 
                            placeholder="john@example.com"
                            style={{ borderColor: fieldErrors.email ? "#c62828" : "" }}
                        />
                        {fieldErrors.email && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.email}
                            </span>
                        )}
                    </div>

                    <div className="form-group" style={{ display: "flex", flexDirection: "column", marginBottom: "0px" }}>
                        <label>Phone Number</label>
                        <input 
                            type="tel" 
                            value={phone} 
                            onChange={handlePhoneChange} 
                            placeholder="9876543210"
                            maxLength="10"
                            style={{ borderColor: fieldErrors.phone ? "#c62828" : "" }}
                        />
                        {fieldErrors.phone && (
                            <span style={{ color: "#c62828", fontSize: "12px", marginTop: "4px", fontWeight: "500" }}>
                                {fieldErrors.phone}
                            </span>
                        )}
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginTop: "24px" }}>

                    <button type="submit" className="btn-primary">
                        Save
                    </button>
                    <button type="button" className="btn-secondary" onClick={clearForm}>
                                Reset
                            </button>
                            </div>
                            
                </form>
            </div>

            <div className="table-container">
                {loading ? <p style={{ padding: 20 }}>Loading customer directories...</p> : (
                    <table>
                        <thead>
                            <tr>
                                <th style={{ width: "70px" }}>S.No</th>
                                <th>Full Name</th>
                                <th>Email Address</th>
                                <th>Phone Number</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: "center", color: "#888", padding: "20px" }}>
                                        No customer records found.
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer, index) => (
                                    <tr key={customer.id}>
                                        <td>{index + 1}</td>
                                        <td><strong>{customer.full_name}</strong></td>
                                        <td>{customer.email}</td>
                                        <td>{customer.phone_number}</td>
                                        <td style={{ textAlign: "right" }}>
                                            <button className="btn-danger" onClick={() => deleteCustomer(customer.id)}>
                                                Delete
                                            </button>
                                            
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

export default Customers;