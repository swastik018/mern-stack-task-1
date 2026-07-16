import React from "react";

function EmployeeCard({ employee }) {
  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.split(" ");
    if (parts.length > 1) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarStyle = (name) => {
    const gradients = [
      "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)", // Blue
      "linear-gradient(135deg, #10b981 0%, #047857 100%)", // Green
      "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)", // Purple
      "linear-gradient(135deg, #ec4899 0%, #be185d 100%)", // Pink
      "linear-gradient(135deg, #f59e0b 0%, #b45309 100%)", // Orange
    ];
    
    let hash = 0;
    const nameStr = name || "Employee";
    for (let i = 0; i < nameStr.length; i++) {
      hash = nameStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % gradients.length;
    return { background: gradients[index] };
  };

  const getDepartmentClass = (dept) => {
    if (!dept) return "badge-other";
    const lowerDept = dept.toLowerCase();
    if (lowerDept.includes("dev")) return "badge-development";
    if (lowerDept.includes("design") || lowerDept.includes("ui") || lowerDept.includes("ux")) return "badge-design";
    return "badge-other";
  };

  return (
    <div className="card">
      <div className="avatar" style={getAvatarStyle(employee.name)}>
        {getInitials(employee.name)}
      </div>
      <h2>{employee.name}</h2>
      <div className="role-tag">{employee.role}</div>
      
      <div className="divider"></div>
      
      <div className="info-row">
        <span className="info-label">Role</span>
        <span className="info-value">{employee.role}</span>
      </div>
      
      <div className="info-row">
        <span className="info-label">Department</span>
        <span className="info-value">
          <span className={`badge ${getDepartmentClass(employee.department)}`}>
            {employee.department}
          </span>
        </span>
      </div>
    </div>
  );
}

export default EmployeeCard;
