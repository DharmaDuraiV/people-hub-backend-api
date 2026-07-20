const express = require("express");

const router = express.Router();

const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  updateEmployeeStatus,
  exportEmployees,
} = require("../controllers/employee.controller");

// Export Employees
router.get("/export", exportEmployees);

// Employee CRUD
router.route("/").post(createEmployee).get(getEmployees);

router
  .route("/:id")
  .get(getEmployeeById)
  .put(updateEmployee)
  .delete(deleteEmployee);

// Update Employee Status
router.patch("/:id/status", updateEmployeeStatus);

module.exports = router;
