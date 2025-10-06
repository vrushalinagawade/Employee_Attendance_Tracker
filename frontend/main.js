const API="http://localhost:5000";

// Login
async function login(evet){
  event.preventDefault();
  const res = await fetch(API+"/login",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      username: document.getElementById("username").value,
      password: document.getElementById("password").value
    })
  });
 
  const data = await res.json();
  if(data.success){
    localStorage.setItem("loggedIn","true");
    alert("Login successful");
    location.href="index.html";
  } else alert("Invalid credentials");
}

// Logout
function logout(){
  localStorage.removeItem("loggedIn");
  location.href="login.html";
}

// Add Employee
async function addEmployee(event){
  event.preventDefault();
  const res = await fetch(API+"/employees",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      name: document.getElementById("empName").value,
      designation: document.getElementById("empDesignation").value,
      department: document.getElementById("empDept").value,
      join_date: document.getElementById("empJoin").value
    })
  });
  const data = await res.json();
  alert(data.message);
  document.getElementById("addEmpForm").reset();
}

// Mark Attendance
async function markAttendance(event)
{
    event.preventDefault()  
  const res = await fetch(API+"/attendance",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      emp_id: document.getElementById("attEmpId").value,
      date: document.getElementById("attDate").value,
      status: document.getElementById("attStatus").value,
      check_in: document.getElementById("attCheckIn").value,
      check_out: document.getElementById("attCheckOut").value
    })
  });
  const data = await res.json();
  console.log(data)
  alert(data.message);
  document.getElementById("markAttendForm").reset();
}

// Load Report
async function loadReport(){
  const res = await fetch(API+"/report");
  const data = await res.json();

  const tbody = document.querySelector("#reportTable tbody");
  tbody.innerHTML="";
  data.forEach(r=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td>${r.name}</td><td>${r.date}</td><td>${r.status}</td><td>${r.check_in||""}</td><td>${r.check_out||""}</td>`;
    tbody.appendChild(tr);
  });

  const statusCount={Present:0, Absent:0, Late:0, "Half-day":0};
  data.forEach(r=>{
    if(statusCount[r.status] !== undefined) statusCount[r.status]++;
  });

  const ctx=document.getElementById("statusChart")?.getContext('2d');
  if(ctx){
    new Chart(ctx,{
      type:'pie',
      data:{
        labels:Object.keys(statusCount),
        datasets:[{
          data:Object.values(statusCount),
          backgroundColor:['green','red','orange','blue']
        }]
      }
    });
  }
}

// Auto load report if page has table
if(document.querySelector("#reportTable")) loadReport();
