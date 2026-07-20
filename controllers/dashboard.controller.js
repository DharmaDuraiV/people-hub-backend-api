const { Employee } = require("../models");
const { asyncHandler } = require("../middlewares/errorHandler");

exports.getDashboard = asyncHandler(async (req, res) => {
  const totalEmployees = await Employee.count();

  const activeEmployees = await Employee.count({
    where: {
      status: "Active",
    },
  });

  const inactiveEmployees = await Employee.count({
    where: {
      status: "Inactive",
    },
  });

  const totalDepartments = await Employee.count({
    distinct: true,
    col: "departmentId",
  });

  return res.status(200).json({
    success: true,
    data: {
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      totalDepartments,
    },
  });
});