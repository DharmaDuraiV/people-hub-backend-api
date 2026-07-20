const Department = require("./department.model");
const Employee = require("./employee.model");

// One Department -> Many Employees
Department.hasMany(Employee, {
  foreignKey: "departmentId",
  as: "employees",
});

// Many Employees -> One Department
Employee.belongsTo(Department, {
  foreignKey: "departmentId",
  as: "department",
});

module.exports = {
  Department,
  Employee,
};
