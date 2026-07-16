import express from "express";
import Employee from "../models/Employee.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const employees = await Employee.find();

    if (employees.length === 0) {
      const sampleEmployees = [
        {
          name: "Rahul Sharma",
          role: "Frontend Developer",
          department: "Development"
        },
        {
          name: "Priya Das",
          role: "Backend Developer",
          department: "Development"
        },
        {
          name: "Aman Verma",
          role: "UI Designer",
          department: "Design"
        }
      ];

      await Employee.insertMany(sampleEmployees);

      const data = await Employee.find();
      return res.json(data);
    }

    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
