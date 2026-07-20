const express = require("express");
const cors = require("cors");

const departmentRoutes = require("./routes/department.routes");
const employeeRoutes = require("./routes/employee.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const { errorHandler, notFound } = require("./middlewares/errorHandler");

const app = express();

app.use(cors());

app.use(express.static("public"));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "People Hub API is running...",
  });
});

// Routes
app.use("/departments", departmentRoutes);
app.use("/employees", employeeRoutes);
app.use("/dashboard", dashboardRoutes);

// Error Middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;
