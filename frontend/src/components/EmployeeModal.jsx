import React, { useState, useEffect } from "react";

function EmployeeModal({ isOpen, onClose, employee, onSave }) {
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    department: "",
    status: "Active",
    joinDate: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (employee) {
      // Edit mode: populate existing values
      setFormData({
        name: employee.name || "",
        role: employee.role || "",
        department: employee.department || "",
        status: employee.status || "Active",
        joinDate: employee.joinDate ? new Date(employee.joinDate).toISOString().split("T")[0] : "",
      });
    } else {
      // Create mode: reset form
      setFormData({
        name: "",
        role: "",
        department: "",
        status: "Active",
        joinDate: new Date().toISOString().split("T")[0],
      });
    }
    setErrors({});
  }, [employee, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.role.trim()) newErrors.role = "Role is required";
    if (!formData.department.trim()) newErrors.department = "Department is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave(formData);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{employee ? "Edit Team Member" : "Add Team Member"}</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter Employee Name"
                style={errors.name ? { borderColor: "var(--danger)" } : {}}
              />
              {errors.name && <span style={{ color: "var(--danger)", fontSize: "0.75rem", fontWeight: 500 }}>{errors.name}</span>}
            </div>

            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="role">Role / Job Title *</label>
                <input
                  type="text"
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Engineer"
                  style={errors.role ? { borderColor: "var(--danger)" } : {}}
                />
                {errors.role && <span style={{ color: "var(--danger)", fontSize: "0.75rem", fontWeight: 500 }}>{errors.role}</span>}
              </div>
              
              <div className="form-group">
                <label htmlFor="department">Department *</label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  style={errors.department ? { borderColor: "var(--danger)" } : {}}
                >
                  <option value="">Select Department</option>
                  <option value="Development">Development</option>
                  <option value="Design">Design</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Product Management">Product Management</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Operations">Operations</option>
                  <option value="Finance">Finance</option>
                </select>
                {errors.department && <span style={{ color: "var(--danger)", fontSize: "0.75rem", fontWeight: 500 }}>{errors.department}</span>}
              </div>
            </div>

            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="status">Work Status</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active (On-site)</option>
                  <option value="Remote">Remote</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="joinDate">Join Date</label>
                <input
                  type="date"
                  id="joinDate"
                  name="joinDate"
                  value={formData.joinDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {employee ? "Save Changes" : "Create Member"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EmployeeModal;
