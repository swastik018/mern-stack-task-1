import { useEffect, useState } from "react";
import axios from "axios";
import EmployeeCard from "./components/EmployeeCard";

function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  const fetchEmployees = () => {
    setLoading(true);
    setError(null);
    axios
      .get("http://localhost:5000/api/employees")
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

  // Filter logic
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.role.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept =
      selectedDept === "All" ||
      employee.department.toLowerCase() === selectedDept.toLowerCase();

    return matchesSearch && matchesDept;
  });

  // Calculate unique departments for filter buttons
  const departments = ["All", ...new Set(employees.map((emp) => emp.department))];

  // Stats calculation
  const totalEmployees = employees.length;
  const uniqueDeptsCount = new Set(employees.map((emp) => emp.department)).size;
  const uniqueRolesCount = new Set(employees.map((emp) => emp.role)).size;

  return (
    <div className="container">
      <header>
        <h1>Employee Hub</h1>
        <p className="subtitle">Real-time team directory & department statistics</p>
      </header>

      {/* Stats Counter */}
      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-val">{totalEmployees}</div>
          <div className="stat-label">Total Employees</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{uniqueDeptsCount}</div>
          <div className="stat-label">Departments</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{uniqueRolesCount}</div>
          <div className="stat-label">Specialist Roles</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="controls-card">
        <div className="search-wrapper">
          <svg
            className="search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, role, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {departments.length > 1 && (
          <div className="filter-group">
            {departments.map((dept) => (
              <button
                key={dept}
                className={`filter-btn ${selectedDept.toLowerCase() === dept.toLowerCase() ? "active" : ""}`}
                onClick={() => setSelectedDept(dept)}
              >
                {dept}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid Content */}
      <div className="grid">
        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner"></div>
            <p>Fetching team data...</p>
          </div>
        ) : error ? (
          <div className="error-wrapper">
            <p style={{ color: "#ef4444", fontSize: "1.1rem" }}>{error}</p>
            <button className="retry-btn" onClick={fetchEmployees}>
              Retry Connection
            </button>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="no-results">
            <p>No employees match your search query or selected department.</p>
          </div>
        ) : (
          filteredEmployees.map((employee) => (
            <EmployeeCard key={employee._id} employee={employee} />
          ))
        )}
      </div>
    </div>
  );
}

export default App;
