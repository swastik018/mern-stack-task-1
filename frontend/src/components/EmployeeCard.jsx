import React from "react";

function EmployeeCard({ employee, onClick, getAvatarStyle, getInitials }) {
  const getStatusClass = (status) => {
    if (!status) return "active";
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <div className="employee-card" onClick={() => onClick(employee)}>
      <div className="employee-card-header">
        <div className="avatar-wrapper">
          <div className="employee-avatar" style={getAvatarStyle(employee.name)}>
            {getInitials(employee.name)}
          </div>
          <span className={`status-dot-overlay ${getStatusClass(employee.status)}`} />
        </div>
        
        {/* Subtle detail indicator */}
        <button className="card-options-btn" aria-label="View Profile">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>

      <div className="employee-card-body">
        <h3>{employee.name}</h3>
        <div className="employee-card-role">{employee.role}</div>
      </div>

      <div className="card-details-list">
        <div className="card-detail-item">
          <svg className="card-detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
          </svg>
          <span className="badge-dept" style={{
            backgroundColor: employee.department === "Development" ? "var(--primary-light)" : 
                             employee.department === "Design" ? "var(--success-light)" : "var(--warning-light)",
            color: employee.department === "Development" ? "var(--primary)" : 
                   employee.department === "Design" ? "var(--success)" : "var(--warning)"
          }}>
            {employee.department}
          </span>
        </div>
      </div>
    </div>
  );
}

export default EmployeeCard;
