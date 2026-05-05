import Salary from "../models/Salary.js";
import Employee from "../models/Employees.js";
import Department from "../models/Department.js";

// Create a new salary record
export const createSalary = async (req, res) => {
  const { grossSalary, totalDeduction, month, emplooyeNumber } = req.body;

  try {
    const gross = Number(grossSalary);
    const deduction = Number(totalDeduction);

    // 1. Non-negative check
    if (gross < 0 || deduction < 0) {
      return res.status(400).json({ message: "Salary and deduction cannot be negative." });
    }

    // 2. Deduction limit check
    if (deduction > gross) {
      return res.status(400).json({ message: "Deduction cannot be more than the gross salary." });
    }

    // 3. Department gross salary limit check - ENSURE USER OWNERSHIP
    const employee = await Employee.findOne({ _id: emplooyeNumber, userID: req.user?.id }).populate("department");
    if (!employee) {
      return res.status(404).json({ message: "Employee not found or unauthorized." });
    }

    const deptBaseGross = Number(employee.department.grossSalary);
    if (gross > deptBaseGross) {
      return res.status(400).json({ message: `Gross salary cannot exceed the department base of ${deptBaseGross}.` });
    }

    // 4. Future date check and Hire date check
    const [yearStr, monthStr] = month.split('-');
    const selectedMonth = new Date(Number(yearStr), Number(monthStr) - 1, 1);
    
    if (employee.hiredDate) {
      const hiredDate = new Date(employee.hiredDate);
      const hiredMonth = new Date(hiredDate.getFullYear(), hiredDate.getMonth(), 1);
      if (selectedMonth < hiredMonth) {
        return res.status(400).json({ message: "Cannot pay an employee for a month before they were hired." });
      }
    }

    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    if (selectedMonth > currentMonth) {
      return res.status(400).json({ message: "Payment month cannot be in the future." });
    }

    // 5. Double payment check - PER USER
    const existingPayment = await Salary.findOne({
      emplooyeNumber,
      userID: req.user?.id,
      month: {
        $gte: selectedMonth,
        $lt: new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 1)
      }
    });



    if (existingPayment) {
      return res.status(400).json({ message: "Employee has already been paid for this month." });
    }

    const computedNet = gross - deduction;
    const newSalary = new Salary({
      grossSalary,
      totalDeduction,
      netSalary: computedNet,
      month: selectedMonth,
      emplooyeNumber,
      userID: req.user?.id,
    });

    await newSalary.save();
    return res.status(201).json({ message: "Salary record created successfully", salary: newSalary });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message || "Failed to create salary record" });
  }
};


// Get all salary records
export const getSalaries = async (req, res) => {
  try {
    const salaries = await Salary.find({ userID: req.user?.id }).populate("emplooyeNumber").populate("userID");
    return res.status(200).json(salaries);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch salary records" });
  }
};

// Get a single salary record by ID
export const getSalaryById = async (req, res) => {
  try {
    const salary = await Salary.findOne({ _id: req.params.id, userID: req.user?.id }).populate("emplooyeNumber").populate("userID");
    if (!salary) {
      return res.status(404).json({ message: "Salary record not found or unauthorized" });
    }
    return res.status(200).json(salary);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch salary record" });
  }
};

export const updateSalary = async (req, res) => {
  try {
    const { grossSalary, emplooyeNumber } = req.body;
    
    // If updating gross or employee, re-verify department limits
    if (grossSalary || emplooyeNumber) {
      const currentSalary = await Salary.findOne({ _id: req.params.id, userID: req.user?.id });
      if (!currentSalary) return res.status(404).json({ message: "Salary record not found or unauthorized" });

      const empId = emplooyeNumber || currentSalary.emplooyeNumber;
      const employee = await Employee.findOne({ _id: empId, userID: req.user?.id }).populate("department");
      
      if (employee && grossSalary > employee.department.grossSalary) {
        return res.status(400).json({ message: `Gross salary cannot exceed the department base of ${employee.department.grossSalary}.` });
      }
    }

    const updatedSalary = await Salary.findOneAndUpdate(
      { _id: req.params.id, userID: req.user?.id }, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!updatedSalary) {
      return res.status(404).json({ message: "Salary record not found or unauthorized" });
    }
    return res.status(200).json({ message: "Salary record updated successfully", salary: updatedSalary });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update salary record" });
  }
};


// Delete a salary record
export const deleteSalary = async (req, res) => {
  try {
    const deletedSalary = await Salary.findOneAndDelete({ _id: req.params.id, userID: req.user?.id });
    if (!deletedSalary) {
      return res.status(404).json({ message: "Salary record not found or unauthorized" });
    }
    return res.status(200).json({ message: "Salary record deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to delete salary record" });
  }
};

