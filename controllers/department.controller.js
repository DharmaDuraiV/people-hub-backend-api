const { Department, Employee } = require("../models");
const { asyncHandler, AppError } = require("../middlewares/errorHandler");

exports.createDepartment = asyncHandler(async (req, res, next) => {
  const { departmentName } = req.body;

  if (!departmentName || !departmentName.trim()) {
    return next(new AppError("Department name is required", 400));
  }

  const existingDepartment = await Department.findOne({
    where: {
      departmentName: departmentName.trim(),
    },
  });

  if (existingDepartment) {
    return next(new AppError("Department with this name already exists", 409));
  }

  const department = await Department.create({
    departmentName: departmentName.trim(),
  });

  return res.status(201).json({
    success: true,
    data: department,
  });
});

exports.getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.findAll({
    order: [["id", "ASC"]],
  });

  return res.status(200).json({
    success: true,
    data: departments,
  });
});

exports.getDepartmentById = asyncHandler(async (req, res, next) => {
  const department = await Department.findByPk(req.params.id);

  if (!department) {
    return next(new AppError("Department not found", 404));
  }

  return res.status(200).json({
    success: true,
    data: department,
  });
});

exports.updateDepartment = asyncHandler(async (req, res, next) => {
  const { departmentName } = req.body;

  const department = await Department.findByPk(req.params.id);

  if (!department) {
    return next(new AppError("Department not found", 404));
  }

  if (!departmentName || !departmentName.trim()) {
    return next(new AppError("Department name is required", 400));
  }

  const existingDepartment = await Department.findOne({
    where: {
      departmentName: departmentName.trim(),
    },
  });

  if (existingDepartment && existingDepartment.id !== Number(req.params.id)) {
    return next(
      new AppError("Another department with this name already exists", 409),
    );
  }

  await department.update({
    departmentName: departmentName.trim(),
  });

  return res.status(200).json({
    success: true,
    data: department,
  });
});

exports.deleteDepartment = asyncHandler(async (req, res, next) => {
  const department = await Department.findByPk(req.params.id);

  if (!department) {
    return next(new AppError("Department not found", 404));
  }

  const employeeCount = await Employee.count({
    where: {
      departmentId: req.params.id,
    },
  });

  if (employeeCount > 0) {
    return next(
      new AppError(
        `Cannot delete department. ${employeeCount} employee(s) belong to this department.`,
        409,
      ),
    );
  }

  await department.destroy();

  return res.status(200).json({
    success: true,
    message: "Department deleted successfully",
  });
});
