const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.json());

const jwt = require("jsonwebtoken");
const SECRET_KEY = "attendance_secret";


// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "employee_attendance"
});

db.connect(err => {
  if(err) console.error("DB connection error:", err);
  else console.log("MySQL Connected");
});


// Admin login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  db.query("SELECT * FROM admins WHERE username=?", [username], async (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    console.log("Query result:", result); 

    if (result.length > 0) {
      if (password == result[0].password) {
        return res.json({ success: true, message: "Login successful" });
      }
    }
    res.json({ success: false, message: "Invalid credentials" });
  });
});


app.post("/employees", async (req,res) => {
  const { name, designation, department, join_date, email, password } = req.body;
  console.log("Received data:", req.body);

  if (!password) return res.status(400).json({ success:false, message:"Password is required" });

  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO employees (name,designation,department,join_date,email,password) VALUES (?,?,?,?,?,?)",
    [name,designation,department,join_date,email,hashedPassword],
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
     JOIN employees e ON e.id = a.emp_id
     ORDER BY a.date DESC, e.name`,
    (err,result) => {
      if(err) return res.status(500).json({error: err.message});
      res.json(result);
    }
  );
});


app.post("/employee/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM employees WHERE email=?", [email], async (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) return res.json({ success: false, message: "Invalid credentials" });

    const match = await bcrypt.compare(password, result[0].password);
    if (!match) return res.json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign({ emp_id: result[0].id }, SECRET_KEY, { expiresIn: "1d" });
    res.json({ success: true, message: "Login successful", token });
  });
});

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Missing token" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.emp_id = decoded.emp_id;
    next();
  });
}

app.get("/employee/attendance", verifyToken, (req, res) => {
  const emp_id = req.emp_id;

  db.query(
    `SELECT date, status, check_in, check_out
     FROM attendance
     WHERE emp_id = ?
     ORDER BY date DESC`,
    [emp_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result);
    }
  );
});



// Start server
app.listen(5000, () => console.log("Server running on http://localhost:5000"));
