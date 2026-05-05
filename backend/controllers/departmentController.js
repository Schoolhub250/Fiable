import Department from "../models/Department.js";

export const createDepartment = async (req, res) => {
  try {
    const department = await Department.create({ 
      ...req.body, 
      userID: req.user?.id 
    });
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



export const getDepartment = async (req, res) => {
  try {
    const department = await Department.find({ userID: req.user?.id });
    res.status(200).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findOne({ _id: req.params.id, userID: req.user?.id });
    if (!department) {
      return res.status(404).json({ message: "Department not found or unauthorized" });
    }
    res.status(200).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findOneAndUpdate(
      { _id: req.params.id, userID: req.user?.id },
      req.body,
      { new: true }
    );
    if (!department) {
      return res.status(404).json({ message: "Department not found or unauthorized" });
    }
    res.status(200).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findOneAndDelete({ _id: req.params.id, userID: req.user?.id });
    if (!department) {
      return res.status(404).json({ message: "Department not found or unauthorized" });
    }
    res.status(200).json({ message: "Department deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

