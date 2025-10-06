const API = "http://localhost:5000";

// Admin Login
async function login(event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    alert("Username and password are required");
    return;
  }

  try {
    const res = await fetch(API + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    if (!res.ok) throw new Error("Network response was not ok");

    const data = await res.json();
    console.log("Login response:", data); // debug

    if (data.success) {
      alert("Login successful");
      localStorage.setItem("loggedIn", "admin");
      location.href = "index.html";
    } else {
      alert(data.message || "Invalid credentials");
    }

  } catch (error) {
    console.error("Login error:", error);
    alert("Something went wrong. Check console for details.");
  }
}


// Admin Logout
function logout() {
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("emp_token");
  location.href = "login.html";
}

// Add Employee
async function addEmployee(event) {
  event.preventDefault();
  const password = document.getElementById("empPassword").value;

  if (!password) {
    alert("Password cannot be empty");
    return;
  }

  const res = await fetch(API + "/employees", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: document.getElementById("empName").value,
      email: document.getElementById("empEmail").value,
      password: password,
      designation: document.getElementById("empDesignation").value,
      department: document.getElementById("empDept").value,
      join_date: document.getElementById("empJoin").value,
    }),
  });

  const data = await res.json();
  alert(data.message);
  document.getElementById("addEmpForm").reset();
}

// Mark Attendance
async function markAttendance(event) {
  event.preventDefault();
  const res = await fetch(API + "/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      emp_id: document.getElementById("attEmpId").value,
      date: document.getElementById("attDate").value,
      status: document.getElementById("attStatus").value,
      check_in: document.getElementById("attCheckIn").value,
      check_out: document.getElementById("attCheckOut").value,
    }),
  });

  const data = await res.json();
  alert(data.message);
  document.getElementById("markAttendForm").reset();
}

// Load Admin Report
async function loadReport() {
  const res = await fetch(API + "/report");
  const data = await res.json();

  const tbody = document.querySelector("#reportTable tbody");
  tbody.innerHTML = "";
  data.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.name}</td><td>${r.date}</td><td>${r.status}</td><td>${r.check_in || ""}</td><td>${r.check_out || ""}</td>`;
    tbody.appendChild(tr);
  });

  const statusCount = { Present: 0, Absent: 0, Late: 0, "Half-day": 0 };
  data.forEach((r) => {
    if (statusCount[r.status] !== undefined) statusCount[r.status]++;
  });

  const ctx = document.getElementById("statusChart")?.getContext("2d");
  if (ctx) {
    new Chart(ctx, {
      type: "pie",
      data: {
        labels: Object.keys(statusCount),
        datasets: [
          {
            data: Object.values(statusCount),
            backgroundColor: ["green", "red", "orange", "blue"],
          },
        ],
      },
    });
  }
}

// Employee Login
async function empLogin(event) {
  event.preventDefault();
  const email = document.getElementById("empEmail").value;
  const password = document.getElementById("empPassword").value;

  if (!email || !password) {
    alert("Email and password are required");
    return;
  }

  const res = await fetch(API + "/employee/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (data.success) {
    localStorage.setItem("emp_token", data.token);
    alert("Login successful");
    location.href = "employee-dashboard.html";
  } else {
    alert(data.message || "Invalid credentials");
  }
}

// Load Employee Dashboard (their own attendance)
async function loadEmpDashboard() {
  const token = localStorage.getItem("emp_token");
  if (!token) return;

  const res = await fetch(API + "/employee/attendance", {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  const tbody = document.querySelector("#empReportTable tbody");
  tbody.innerHTML = "";

  data.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.date}</td><td>${r.status}</td><td>${r.check_in || ""}</td><td>${r.check_out || ""}</td>`;
    tbody.appendChild(tr);
  });
}

if (document.querySelector("#reportTable")) loadReport();

if (document.querySelector("#empReportTable")) loadEmpDashboard();
