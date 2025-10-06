const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // put your MySQL password
  database: "employee_attendance"
});

db.connect(err => {
  if(err) console.error("DB connection error:", err);
  else console.log("✅ MySQL Connected");
});

// -------- Routes --------

// Admin login
app.post("/login", async (req,res) => {
  const { username,password } = req.body;
  db.query("SELECT * FROM admins WHERE username=?", [username], async (err,result)=>{
    if(err) return res.status(500).json({error: err.message});
    if(result.length > 0){
      // const match = await bcrypt.compare(password, result[0].password);
      
      if(password ==result[0].password ){

        return res.json({success:true, message:"Login successful"});
      }
      
    }
    res.json({success:false, message:"Invalid credentials"});
  });
});

// Add Employee
app.post("/employees", (req,res) => {
  const { name, designation, department, join_date } = req.body;
  db.query(
    "INSERT INTO employees (name,designation,department,join_date) VALUES (?,?,?,?)",
    [name,designation,department,join_date],
    (err,result) => {
      if(err) return res.status(500).json({error: err.message});
      res.json({success:true,message:"Employee added", emp_id: result.insertId});
    }
  );
});

// Mark Attendance
app.post("/attendance", (req,res) => {
  const { emp_id, date, status, check_in, check_out } = req.body;
  db.query(
    "INSERT INTO attendance (emp_id,date,status,check_in,check_out) VALUES (?,?,?,?,?)",
    [emp_id,date,status,check_in||null,check_out||null],
    (err,result) => {
      console.log({
        err,result
      })
      if(err) return res.status(500).json({error: err.message,message:err.message});
      res.json({success:true,message:"Attendance marked"});
    }
  );
});

// Attendance Report
app.get("/report", (req,res) => {
  db.query(
    `SELECT e.name,a.date,a.status,a.check_in,a.check_out
     FROM attendance a
     JOIN employees e ON e.emp_id = a.emp_id
     ORDER BY a.date DESC, e.name`,
    (err,result) => {
      if(err) return res.status(500).json({error: err.message});
      res.json(result);
    }
  );
});

// Start server
app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));
