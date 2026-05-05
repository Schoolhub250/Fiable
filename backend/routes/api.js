import express from "express";
const route = express.Router();

import {createUser, loginUser, updateUser, deleteUser} from "../controllers/authController.js";
import {createDepartment,getDepartment,getDepartmentById,updateDepartment,deleteDepartment} from "../controllers/departmentController.js";
import {createEmployee,getEmployee,getEmployeeById,updateEmployee,deleteEmployee} from "../controllers/employeesController.js";
import {createSalary,getSalaries,getSalaryById,updateSalary,deleteSalary} from "../controllers/salaryController.js";

import AuthMiddleware from "../middleware/authmiddleware.js";


route.post('/createUser',createUser)
route.post('/login',loginUser)
route.put('/updateUser',AuthMiddleware,updateUser)
route.delete('/deleteUser',AuthMiddleware,deleteUser)

route.post('/createDepartment',AuthMiddleware,createDepartment)
route.get('/getDepartment',AuthMiddleware,getDepartment)
route.get('/getDepartmentById/:id',AuthMiddleware,getDepartmentById)
route.put('/updateDepartment/:id',AuthMiddleware,updateDepartment)

route.delete('/deleteDepartment/:id',AuthMiddleware,deleteDepartment)

route.post('/createEmployee',AuthMiddleware,createEmployee)
route.get('/getEmployee',AuthMiddleware,getEmployee)
route.get('/getEmployeeById/:id',AuthMiddleware,getEmployeeById)
route.put('/updateEmployee/:id',AuthMiddleware,updateEmployee)
route.delete('/deleteEmployee/:id',AuthMiddleware,deleteEmployee)

route.post('/createSalary',AuthMiddleware,createSalary)
route.get('/getSalaries',AuthMiddleware,getSalaries)
route.get('/getSalaryById/:id',AuthMiddleware,getSalaryById)
route.put('/updateSalary/:id',AuthMiddleware,updateSalary)
route.delete('/deleteSalary/:id',AuthMiddleware,deleteSalary)



export default route;