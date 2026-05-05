import Employee from "../models/Employees.js";

// Create employee
export const createEmployee = async (req, res) => {
  try {
    const { telephone } = req.body;
    
    // Validate telephone: 078, 079, 072, 073 and 10 digits
    const phoneRegex = /^07[2389][0-9]{7}$/;
    if (!phoneRegex.test(telephone)) {
      return res.status(400).json({ message: "Invalid contact. Must start with 078, 079, 072, or 073 and be 10 digits." });
    }

    // Auto-increment employee number PER USER
    const lastEmployee = await Employee.findOne({ userID: req.user?.id }).sort({ createdAt: -1 });
    let nextNumber = "EMP-001";
    if (lastEmployee && lastEmployee.emplooyeNumber) {
      const lastIdMatch = lastEmployee.emplooyeNumber.match(/EMP-(\d+)/);
      if (lastIdMatch) {
        const nextId = parseInt(lastIdMatch[1]) + 1;
        nextNumber = `EMP-${nextId.toString().padStart(3, "0")}`;
      }
    }

    const employee = await Employee.create({ 
      ...req.body, 
      emplooyeNumber: nextNumber,
      userID: req.user?.id 
    });
    res.status(201).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all employees
export const getEmployee = async (req, res) => {
  try {
    const employees = await Employee.find({ userID: req.user?.id }).populate("department");
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get employee by ID
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, userID: req.user?.id });
    if (!employee) return res.status(404).json({ message: "Employee not found or unauthorized" });
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update employee
export const updateEmployee = async (req, res) => {
  try {
    const { telephone } = req.body;
    if (telephone) {
      const phoneRegex = /^07[2389][0-9]{7}$/;
      if (!phoneRegex.test(telephone)) {
        return res.status(400).json({ message: "Invalid contact. Must start with 078, 079, 072, or 073 and be 10 digits." });
      }
    }

    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, userID: req.user?.id }, 
      req.body, 
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found or unauthorized" });
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete employee
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOneAndDelete({ _id: req.params.id, userID: req.user?.id });
    if (!employee) return res.status(404).json({ message: "Employee not found or unauthorized" });
    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


