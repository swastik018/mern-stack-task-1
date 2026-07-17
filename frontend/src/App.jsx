import { useEffect, useState } from "react";
import axios from "axios";
import EmployeeCard from "./components/EmployeeCard";
import EmployeeDrawer from "./components/EmployeeDrawer";
import EmployeeModal from "./components/EmployeeModal";

const API_BASE_URL = "http://localhost:5000/api/employees";

function App() {
  // Directory Data State
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search, Filters & Sorting State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [viewType, setViewType] = useState("grid");
  const [activeTab, setActiveTab] = useState("directory");

  // Interface State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("employee-hub-theme") || "dark";
  });
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalEmployee, setModalEmployee] = useState(null);

  // Sync theme with HTML attribute
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("employee-hub-theme", theme);
  }, [theme]);

  // Fetch employees on load
  const fetchEmployees = () => {
    setLoading(true);
    setError(null);
    axios
      .get(API_BASE_URL)
      .then((response) => {
        setEmployees(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("API error:", err);
        setError("Could not connect to the server. Please check if the backend is running.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Theme toggle helper
  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // CRUD Operation Handlers
  const handleSaveEmployee = async (formData) => {
    try {
      if (modalEmployee) {
        // UPDATE MODE
        const response = await axios.put(`${API_BASE_URL}/${modalEmployee._id}`, formData);
        setEmployees((prev) =>
          prev.map((emp) => (emp._id === modalEmployee._id ? response.data : emp))
        );
        // Sync selected details view if open
        if (selectedEmployee && selectedEmployee._id === modalEmployee._id) {
          setSelectedEmployee(response.data);
        }
      } else {
        // CREATE MODE
        const response = await axios.post(API_BASE_URL, formData);
        setEmployees((prev) => [response.data, ...prev]);
      }
      setIsModalOpen(false);
      setModalEmployee(null);
    } catch (err) {
      console.error("Error saving employee:", err);
      alert(err.response?.data?.message || "An error occurred while saving.");
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm("Are you sure you want to remove this team member?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      setEmployees((prev) => prev.filter((emp) => emp._id !== id));
      if (selectedEmployee && selectedEmployee._id === id) {
        setSelectedEmployee(null);
      }
    } catch (err) {
      console.error("Error deleting employee:", err);
      alert("Could not delete employee record.");
    }
  };

  const openCreateModal = () => {
    setModalEmployee(null);
    setIsModalOpen(true);
  };

  const openEditModal = (employee) => {
    setModalEmployee(employee);
    setIsModalOpen(true);
  };

  // Avatar initials and gradients generator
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
      "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", // Indigo
      "linear-gradient(135deg, #10b981 0%, #059669 100%)", // Emerald
      "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", // Violet
      "linear-gradient(135deg, #ec4899 0%, #db2777 100%)", // Pink
      "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", // Amber
      "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", // Sky
    ];
    let hash = 0;
    const nameStr = name || "Employee";
    for (let i = 0; i < nameStr.length; i++) {
      hash = nameStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % gradients.length;
    return { background: gradients[index] };
  };

  // List unique departments and statuses for filter options
  const departments = ["All", ...new Set(employees.map((emp) => emp.department))].filter(Boolean);
  const statuses = ["All", "Active", "Remote", "On Leave"];

  // Filter & Sorting Computation
  const filteredEmployees = employees
    .filter((emp) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        emp.name?.toLowerCase().includes(query) ||
        emp.role?.toLowerCase().includes(query) ||
        emp.department?.toLowerCase().includes(query);

      const matchesDept =
        selectedDept === "All" || emp.department?.toLowerCase() === selectedDept.toLowerCase();

      const matchesStatus =
        selectedStatus === "All" || emp.status?.toLowerCase() === selectedStatus.toLowerCase();

      return matchesSearch && matchesDept && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "name-az") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "name-za") {
        return b.name.localeCompare(a.name);
      }
      if (sortBy === "oldest") {
        return new Date(a.joinDate || a.createdAt) - new Date(b.joinDate || b.createdAt);
      }
      // newest default (by join date / creation time)
      return new Date(b.joinDate || b.createdAt) - new Date(a.joinDate || a.createdAt);
    });

  // Analytics Metrics computation
  const totalCount = employees.length;
  const activeCount = employees.filter((e) => e.status === "Active").length;
  const remoteCount = employees.filter((e) => e.status === "Remote").length;
  const leaveCount = employees.filter((e) => e.status === "On Leave").length;

  // Department counts for bar chart
  const deptAnalyticsMap = employees.reduce((acc, curr) => {
    if (!curr.department) return acc;
    acc[curr.department] = (acc[curr.department] || 0) + 1;
    return acc;
  }, {});

  const departmentAnalyticsList = Object.keys(deptAnalyticsMap)
    .map((name) => ({
      name,
      count: deptAnalyticsMap[name],
      percentage: totalCount > 0 ? Math.round((deptAnalyticsMap[name] / totalCount) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">EH</div>
          <span className="logo-text">EmployeeHub</span>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === "directory" ? "active" : ""}`}
            onClick={() => setActiveTab("directory")}
          >
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            Directory View
          </button>
          
          <button
            className={`nav-item ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => setActiveTab("analytics")}
          >
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
            Analytics Tab
          </button>
        </nav>

        <button className="btn-add-primary" onClick={openCreateModal}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add Member
        </button>

        <div className="sidebar-footer">
          <div className="user-profile-preview">
            <div className="user-avatar-mini">SM</div>
            <span className="user-name-mini">Admin</span>
          </div>
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Dark/Light Mode">
            {theme === "dark" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            )}
          </button>
        </div>
      </aside>

      {/* Main Board Area */}
      <main className="main-content">
        {loading ? (
          <div className="loading-screen">
            <div className="custom-spinner"></div>
            <p style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Retrieving directory files...</p>
          </div>
        ) : error ? (
          <div className="error-screen">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <h3>Database Connection Failed</h3>
            <p>{error}</p>
            <button className="btn-primary" onClick={fetchEmployees} style={{ marginTop: 8 }}>
              Retry Fetching
            </button>
          </div>
        ) : activeTab === "directory" ? (
          <>
            {/* Directory Title Section */}
            <div className="top-header">
              <div className="header-title-section">
                <h1>Team Directory</h1>
                <p>Manage and sort company workspace directory profiles</p>
              </div>
              
              <div className="header-actions">
                <div className="view-toggle">
                  <button
                    className={`view-btn ${viewType === "grid" ? "active" : ""}`}
                    onClick={() => setViewType("grid")}
                    title="Grid Card View"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7"></rect>
                      <rect x="14" y="3" width="7" height="7"></rect>
                      <rect x="14" y="14" width="7" height="7"></rect>
                      <rect x="3" y="14" width="7" height="7"></rect>
                    </svg>
                  </button>
                  <button
                    className={`view-btn ${viewType === "table" ? "active" : ""}`}
                    onClick={() => setViewType("table")}
                    title="Table Spreadsheet View"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="8" y1="6" x2="21" y2="6"></line>
                      <line x1="8" y1="12" x2="21" y2="12"></line>
                      <line x1="8" y1="18" x2="21" y2="18"></line>
                      <line x1="3" y1="6" x2="3.01" y2="6"></line>
                      <line x1="3" y1="12" x2="3.01" y2="12"></line>
                      <line x1="3" y1="18" x2="3.01" y2="18"></line>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="dashboard-metrics">
              <div className="metric-widget">
                <div className="metric-info">
                  <span className="metric-label">Headcount</span>
                  <span className="metric-value">{totalCount}</span>
                </div>
                <div className="metric-icon-box indigo">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                  </svg>
                </div>
              </div>

              <div className="metric-widget">
                <div className="metric-info">
                  <span className="metric-label">Office & Remote</span>
                  <span className="metric-value">{activeCount + remoteCount}</span>
                </div>
                <div className="metric-icon-box emerald">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                </div>
              </div>

              <div className="metric-widget">
                <div className="metric-info">
                  <span className="metric-label">Absent / Leave</span>
                  <span className="metric-value">{leaveCount}</span>
                </div>
                <div className="metric-icon-box amber">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <line x1="19" y1="8" x2="19" y2="14"></line>
                    <line x1="22" y1="11" x2="16" y2="11"></line>
                  </svg>
                </div>
              </div>
            </div>

            {/* Directory Toolbar Control Row */}
            <div className="toolbar-controls">
              <div className="search-field">
                <svg className="search-field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  type="text"
                  className="search-field-input"
                  placeholder="Search name, job title, office..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="filter-controls-group">
                <select
                  className="select-dropdown"
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                >
                  <option value="All">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                <select
                  className="select-dropdown"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  {statuses.map((stat) => (
                    <option key={stat} value={stat}>
                      {stat === "All" ? "All Statuses" : stat}
                    </option>
                  ))}
                </select>

                <select
                  className="select-dropdown"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest Joined</option>
                  <option value="oldest">Oldest Joined</option>
                  <option value="name-az">Alphabetical (A-Z)</option>
                  <option value="name-za">Alphabetical (Z-A)</option>
                </select>
              </div>
            </div>

            {/* List Results Rendering */}
            {filteredEmployees.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 12 }}>
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <p>No matching employee profiles found matching current filters.</p>
              </div>
            ) : viewType === "grid" ? (
              <div className="directory-grid">
                {filteredEmployees.map((employee) => (
                  <EmployeeCard
                    key={employee._id}
                    employee={employee}
                    onClick={setSelectedEmployee}
                    getAvatarStyle={getAvatarStyle}
                    getInitials={getInitials}
                  />
                ))}
              </div>
            ) : (
              <div className="directory-table-container">
                <div className="table-wrapper">
                  <table className="directory-table">
                    <thead>
                      <tr>
                        <th>Employee Name</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Joined Date</th>
                        <th style={{ width: 80 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.map((emp) => (
                        <tr key={emp._id} onClick={() => setSelectedEmployee(emp)}>
                          <td>
                            <div className="table-profile">
                              <div className="table-avatar" style={getAvatarStyle(emp.name)}>
                                {getInitials(emp.name)}
                              </div>
                              <div>
                                <div className="table-name">{emp.name}</div>
                                <div className="table-role">{emp.role}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge-dept" style={{
                              backgroundColor: emp.department === "Development" ? "var(--primary-light)" : 
                                               emp.department === "Design" ? "var(--success-light)" : "var(--warning-light)",
                              color: emp.department === "Development" ? "var(--primary)" : 
                                     emp.department === "Design" ? "var(--success)" : "var(--warning)"
                            }}>
                              {emp.department}
                            </span>
                          </td>
                          <td>
                            <span className={`badge-status ${emp.status?.toLowerCase().replace(/\s+/g, "-")}`}>
                              <span className={`indicator-dot ${emp.status?.toLowerCase().replace(/\s+/g, "-")}`} />
                              {emp.status}
                            </span>
                          </td>
                          <td>{emp.joinDate ? new Date(emp.joinDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "N/A"}</td>
                          <td>
                            <div className="table-actions-cell" onClick={(e) => e.stopPropagation()}>
                              <button className="table-action-btn" onClick={() => openEditModal(emp)} title="Edit Member">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                  <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                              </button>
                              <button className="table-action-btn delete" onClick={() => handleDeleteEmployee(emp._id)} title="Delete Member">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Analytics Tab Component */
          <div className="analytics-container">
            <div className="header-title-section">
              <h1>Directory Analytics</h1>
              <p>Visual statistics and demographic breakdown of directory data</p>
            </div>

            {/* Metrics cards row */}
            <div className="dashboard-metrics">
              <div className="metric-widget">
                <div className="metric-info">
                  <span className="metric-label">Departments</span>
                  <span className="metric-value">{departments.filter(d => d !== "All").length}</span>
                </div>
                <div className="metric-icon-box indigo">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                </div>
              </div>

              <div className="metric-widget">
                <div className="metric-info">
                  <span className="metric-label">Active Presence</span>
                  <span className="metric-value">
                    {totalCount > 0 ? Math.round(((activeCount + remoteCount) / totalCount) * 100) : 0}%
                  </span>
                </div>
                <div className="metric-icon-box emerald">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </div>
              </div>

              <div className="metric-widget">
                <div className="metric-info">
                  <span className="metric-label">Average Tenure</span>
                  <span className="metric-value">1.8 yr</span>
                </div>
                <div className="metric-icon-box amber">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                  </svg>
                </div>
              </div>
            </div>

            <div className="analytics-grid">
              <div className="analytics-card">
                <h3 className="analytics-card-title">Department Distribution</h3>
                <div className="analytics-chart-list">
                  {departmentAnalyticsList.length === 0 ? (
                    <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No department metrics available.</p>
                  ) : (
                    departmentAnalyticsList.map((dept) => (
                      <div className="chart-bar-item" key={dept.name}>
                        <div className="chart-bar-label-row">
                          <span className="chart-bar-name">{dept.name}</span>
                          <span className="chart-bar-meta">
                            {dept.count} member{dept.count > 1 ? "s" : ""} ({dept.percentage}%)
                          </span>
                        </div>
                        <div className="chart-bar-container">
                          <div
                            className="chart-bar-fill"
                            style={{
                              width: `${dept.percentage}%`,
                              background: dept.name === "Development" ? "linear-gradient(90deg, var(--primary) 0%, #818cf8 100%)" : 
                                          dept.name === "Design" ? "linear-gradient(90deg, var(--success) 0%, #34d399 100%)" : 
                                          "linear-gradient(90deg, var(--warning) 0%, #fbbf24 100%)"
                            }}
                          ></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="analytics-card">
                <h3 className="analytics-card-title">Employee Status Distribution</h3>
                <div className="donut-stats-list">
                  <div className="donut-stat-row">
                    <span className="donut-stat-indicator">
                      <span className="indicator-dot active" />
                      Active (On-site)
                    </span>
                    <span className="donut-stat-value">{activeCount}</span>
                  </div>
                  
                  <div className="donut-stat-row">
                    <span className="donut-stat-indicator">
                      <span className="indicator-dot remote" />
                      Remote Working
                    </span>
                    <span className="donut-stat-value">{remoteCount}</span>
                  </div>

                  <div className="donut-stat-row">
                    <span className="donut-stat-indicator">
                      <span className="indicator-dot on-leave" />
                      On Leave / Absent
                    </span>
                    <span className="donut-stat-value">{leaveCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Slide-over Profile Drawer Details View */}
      {selectedEmployee && (
        <EmployeeDrawer
          isOpen={!!selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
          employee={selectedEmployee}
          onEdit={(emp) => {
            setSelectedEmployee(null);
            openEditModal(emp);
          }}
          onDelete={(id) => {
            handleDeleteEmployee(id);
          }}
          getAvatarStyle={getAvatarStyle}
          getInitials={getInitials}
        />
      )}

      {/* CRUD Create/Edit Form Modal Overlay */}
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setModalEmployee(null);
        }}
        employee={modalEmployee}
        onSave={handleSaveEmployee}
      />
    </div>
  );
}

export default App;
