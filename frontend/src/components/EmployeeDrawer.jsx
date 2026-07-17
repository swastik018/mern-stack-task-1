import React from "react";

function EmployeeDrawer({ isOpen, onClose, employee, onEdit, onDelete, getAvatarStyle, getInitials }) {
  if (!employee) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getTenure = (dateStr) => {
    if (!dateStr) return "";
    const join = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - join);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} days`;
    const diffMonths = Math.floor(diffDays / 30.44);
    if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? "s" : ""}`;
    const diffYears = Math.floor(diffMonths / 12);
    const remainingMonths = diffMonths % 12;
    
    if (remainingMonths === 0) {
      return `${diffYears} year${diffYears > 1 ? "s" : ""}`;
    }
    return `${diffYears} yr${diffYears > 1 ? "s" : ""}, ${remainingMonths} mo${remainingMonths > 1 ? "s" : ""}`;
  };

  const getStatusClass = (status) => {
    if (!status) return "active";
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <>
      <div className={`drawer-backdrop`} onClick={onClose} />
      <div className={`drawer-content ${isOpen ? "open" : ""}`}>
        <div className="drawer-header">
          <h2>Profile Details</h2>
          <button className="drawer-close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div className="drawer-body">
          <div className="drawer-profile-hero">
            <div className="drawer-avatar" style={getAvatarStyle(employee.name)}>
              {getInitials(employee.name)}
            </div>
            <div className="drawer-name">{employee.name}</div>
            <div className="drawer-role">{employee.role}</div>
            <div className="drawer-badges-row">
              <span className={`badge-dept`} style={{
                backgroundColor: employee.department === "Development" ? "var(--primary-light)" : 
                                 employee.department === "Design" ? "var(--success-light)" : "var(--warning-light)",
                color: employee.department === "Development" ? "var(--primary)" : 
                       employee.department === "Design" ? "var(--success)" : "var(--warning)"
              }}>
                {employee.department}
              </span>
              <span className={`badge-status ${getStatusClass(employee.status)}`}>
                <span className={`indicator-dot ${getStatusClass(employee.status)}`}></span>
                {employee.status}
              </span>
            </div>
          </div>

          <div className="drawer-section">
            <h3 className="drawer-section-title">Employment Overview</h3>
            <div className="drawer-info-grid">
              <div className="drawer-info-item">
                <span className="drawer-info-label">Date Joined</span>
                <span className="drawer-info-value">{formatDate(employee.joinDate)}</span>
              </div>
              {employee.joinDate && (
                <div className="drawer-info-item">
                  <span className="drawer-info-label">Tenure</span>
                  <span className="drawer-info-value">{getTenure(employee.joinDate)}</span>
                </div>
              )}
              <div className="drawer-info-item">
                <span className="drawer-info-label">Direct DB ID</span>
                <span className="drawer-info-value" style={{ fontFamily: "monospace", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  {employee._id}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="drawer-actions">
          <button className="btn-drawer-edit" onClick={() => onEdit(employee)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}>
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Edit Profile
          </button>
          <button className="btn-drawer-delete" onClick={() => onDelete(employee._id)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}>
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
            Delete Member
          </button>
        </div>
      </div>
    </>
  );
}

export default EmployeeDrawer;
