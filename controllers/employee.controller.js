const { Op } = require("sequelize");
const { Parser } = require("json2csv");

const { Employee, Department } = require("../models");
const { asyncHandler, AppError } = require("../middlewares/errorHandler");

const MOBILE_REGEX = /^[0-9]+$/;

const validateEmployeePayload = async (
  data,
  { isUpdate = false, existingId = null } = {},
) => {
  const { employeeCode, fullName, email, mobile, departmentId } = data;

  if (!isUpdate && (!fullName || !fullName.trim())) {
    throw new AppError("Full name is required", 400);
  }

  if (isUpdate && fullName !== undefined && !fullName.trim()) {
    throw new AppError("Full name cannot be empty", 400);
  }

  if (mobile && !MOBILE_REGEX.test(mobile)) {
    throw new AppError("Mobile must contain only digits", 400);
  }

  if (departmentId) {
    const department = await Department.findByPk(departmentId);

    if (!department) {
      throw new AppError("Department not found", 404);
    }
  }

  if (employeeCode) {
    const employee = await Employee.findOne({
      where: { employeeCode },
    });

    if (employee && employee.id !== existingId) {
      throw new AppError("Employee code already exists", 409);
    }
  }

  if (email) {
    const employee = await Employee.findOne({
      where: { email },
    });

    if (employee && employee.id !== existingId) {
      throw new AppError("Email already exists", 409);
    }
  }
};

exports.createEmployee = asyncHandler(async (req, res) => {
  await validateEmployeePayload(req.body);

  const employee = await Employee.create(req.body);

  return res.status(201).json({
    success: true,
    data: employee,
  });
});

exports.getEmployees = asyncHandler(async (req, res, next) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit) || 10, 1);

  const offset = (page - 1) * limit;

  const { search, departmentId, status } = req.query;

  if (status && !["Active", "Inactive"].includes(status)) {
    return next(new AppError("Status must be Active or Inactive", 400));
  }

  const where = {};

  if (search) {
    where[Op.or] = [
      { fullName: { [Op.like]: `%${search}%` } },
      { employeeCode: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
  }

  if (departmentId) {
    where.departmentId = departmentId;
  }

  if (status) {
    where.status = status;
  }

  const { rows, count } = await Employee.findAndCountAll({
    where,
    include: [
      {
        model: Department,
        as: "department",
        attributes: ["id", "departmentName"],
      },
    ],
    limit,
    offset,
    order: [["id", "DESC"]],
  });

  return res.status(200).json({
    success: true,
    data: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  });
});

exports.getEmployeeById = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findByPk(req.params.id, {
    include: [
      {
        model: Department,
        as: "department",
        attributes: ["id", "departmentName"],
      },
    ],
  });

  if (!employee) {
    return next(new AppError("Employee not found", 404));
  }

  return res.status(200).json({
    success: true,
    data: employee,
  });
});

exports.updateEmployee = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findByPk(req.params.id);

  if (!employee) {
    return next(new AppError("Employee not found", 404));
  }

  await validateEmployeePayload(req.body, {
    isUpdate: true,
    existingId: employee.id,
  });

  await employee.update(req.body);

  return res.status(200).json({
    success: true,
    data: employee,
  });
});

exports.deleteEmployee = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findByPk(req.params.id);

  if (!employee) {
    return next(new AppError("Employee not found", 404));
  }

  await employee.destroy();

  return res.status(200).json({
    success: true,
    message: "Employee deleted successfully",
  });
});

exports.updateEmployeeStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  if (!status || !["Active", "Inactive"].includes(status)) {
    return next(new AppError("Status must be Active or Inactive", 400));
  }

  const employee = await Employee.findByPk(req.params.id);

  if (!employee) {
    return next(new AppError("Employee not found", 404));
  }

  employee.status = status;
  await employee.save();

  return res.status(200).json({
    success: true,
    data: employee,
  });
});

exports.exportEmployees = asyncHandler(async (req, res) => {
  const employees = await Employee.findAll({
    include: [
      {
        model: Department,
        as: "department",
        attributes: ["departmentName"],
      },
    ],
    order: [["id", "ASC"]],
  });

  const data = employees.map((employee) => ({
    id: employee.id,
    employeeCode: employee.employeeCode,
    fullName: employee.fullName,
    email: employee.email,
    mobile: employee.mobile,
    departmentName: employee.department
      ? employee.department.departmentName
      : null,
    designation: employee.designation,
    salary: employee.salary,
    status: employee.status,
    createdAt: employee.createdAt,
  }));

  const parser = new Parser({
    fields: [
      "id",
      "employeeCode",
      "fullName",
      "email",
      "mobile",
      "departmentName",
      "designation",
      "salary",
      "status",
      "createdAt",
    ],
  });

  const csv = parser.parse(data);

  res.header("Content-Type", "text/csv");
  res.attachment("employees.csv");

  return res.send(csv);
});
