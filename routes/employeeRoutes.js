import express from "express";
import Employee from "../models/Employee.js";

const router = express.Router();

// GET all employees (seeds database with rich data if empty)
router.get("/", async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });

    if (employees.length === 0) {
      const sampleEmployees = [
        {
          name: "Rahul Sharma",
          role: "Lead Frontend Architect",
          department: "Development",
          status: "Active",
          joinDate: new Date("2024-03-15")
        },
        {
          name: "Priya Das",
          role: "Senior Backend Developer",
          department: "Development",
          status: "Remote",
          joinDate: new Date("2023-11-10")
        },
        {
          name: "Aman Verma",
          role: "Senior Product Designer",
          department: "Design",
          status: "Active",
          joinDate: new Date("2025-01-20")
        },
        {
          name: "Subham Apata",
          role: "Growth Marketing Manager",
          department: "Marketing",
          status: "Remote",
          joinDate: new Date("2024-08-05")
        },
        {
          name: "Swastik Mohapatra",
          role: "Principal Product Manager",
          department: "Product Management",
          status: "On Leave",
          joinDate: new Date("2022-05-14")
        },
        {
          name: "Aisha Patel",
          role: "Director of HR Operations",
          department: "Human Resources",
          status: "Active",
          joinDate: new Date("2021-09-01")
        }
      ];

      await Employee.insertMany(sampleEmployees);
      const data = await Employee.find().sort({ createdAt: -1 });
      return res.json(data);
    }

    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new employee
router.post("/", async (req, res) => {
  const { name, role, department, status, joinDate } = req.body;
  
  if (!name || !role || !department) {
    return res.status(400).json({ message: "Name, role, and department are required." });
  }

  const employee = new Employee({
    name,
    role,
    department,
    status: status || "Active",
    joinDate: joinDate ? new Date(joinDate) : new Date()
  });

  try {
    const newEmployee = await employee.save();
    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT (update) an existing employee
router.put("/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const fields = ["name", "role", "department", "status", "joinDate"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "joinDate") {
          employee[field] = new Date(req.body[field]);
        } else {
          employee[field] = req.body[field];
        }
      }
    });

    const updatedEmployee = await employee.save();
    res.json(updatedEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE an employee
router.delete("/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: "Employee successfully deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
