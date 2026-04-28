import React, { useState, useEffect } from "react";
import "../dashboard.css";

import { db, auth } from "../firebase";
import { signOut } from "firebase/auth";

import {collection, addDoc, getDocs, getDoc, doc, setDoc} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import QRCode from "qrcode";

function Dashboard(){

const navigate = useNavigate();

const logout = async () => {
  await signOut(auth);
  navigate("/");
};

const [page, setPage] = useState("dashboard");

// ---------------- CERTIFICATE FORM ----------------

const [form, setForm] = useState({
  studentName:"",
  studentId:"",
  course:"",
  year:"",
  grade:""
});


// ---------------- STATES ----------------

const [issuedCount,setIssuedCount] = useState(0);
const [issuedHash,setIssuedHash] = useState("");

const [verifyHash,setVerifyHash] = useState("");
const [verifyResult,setVerifyResult] = useState(null);

const [students,setStudents] = useState([]);

const [studentForm,setStudentForm] = useState({
  name:"",
  regNo:"",
  department:"",
  year:""
});

const [college,setCollege] = useState({
  name:"",
  code:"",
  university:"",
  city:""
});

const [colleges,setColleges] = useState([]);

// ---------------- INITIAL LOAD ----------------

useEffect(()=>{

loadStudents();
loadIssuedCertificates();
loadColleges();

},[]);

// ---------------- LOAD ISSUED CERTIFICATES COUNT ----------------

const loadIssuedCertificates = async () => {

try{

const querySnapshot = await getDocs(collection(db,"certificates"));

setIssuedCount(querySnapshot.size);

}catch(err){

console.error("Error loading certificates:", err);

}

};


// ---------------- LOAD STUDENTS ----------------

const loadStudents = async ()=>{

const querySnapshot = await getDocs(collection(db,"students"));

const list=[];

querySnapshot.forEach((doc)=>{
list.push({id:doc.id,...doc.data()});
});

setStudents(list);

};

// ---------------- LOAD COLLEGE ----------------

const loadColleges = async () => {

const querySnapshot = await getDocs(collection(db,"college"));

const list=[];

querySnapshot.forEach((doc)=>{
list.push({id:doc.id,...doc.data()});
});

setColleges(list);

};


// ---------------- ADD STUDENT ----------------

const addStudent = async ()=>{

if(!studentForm.name || !studentForm.regNo){
alert("Student name and register number required");
return;
}

await addDoc(collection(db,"students"),studentForm);

setStudentForm({
name:"",
regNo:"",
department:"",
year:""
});

loadStudents();

};


// ---------------- SAVE COLLEGE ----------------

const saveCollege = async ()=>{

if(!college.name || !college.code){
alert("College name and code required");
return;
}

await addDoc(collection(db,"college"),college);

setCollege({
name:"",
code:"",
university:"",
city:""
});

loadColleges();

};


// ---------------- PDF GENERATOR ----------------

const generatePDF = async (data) => {

const doc = new jsPDF();

const verifyURL = `http://localhost:3000/verify?hash=${data.hash}`;

doc.setFontSize(20);
doc.text("Certificate of Completion",60,40);

doc.setFontSize(14);

doc.text(`Student Name: ${data.studentName}`,20,80);
doc.text(`Student ID: ${data.studentId}`,20,95);
doc.text(`Course: ${data.course}`,20,110);
doc.text(`Grade: ${data.grade}`,20,125);

doc.text(`Certificate Hash:`,20,150);
doc.text(data.hash,20,165);

doc.save("certificate.pdf");

};


// ---------------- ISSUE CERTIFICATE ----------------

const [qrCode,setQrCode] = useState("");

const handleIssue = async (e)=>{

e.preventDefault();

try{

const res = await fetch("http://localhost:4000/issue",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify(form)
});

const data = await res.json();

if(data.success){

const certHash = data.certHash;

await setDoc(doc(db,"certificates",certHash),{
studentName: form.studentName,
studentId: form.studentId,
course: form.course,
grade: form.grade,
certHash: certHash,
status:"Valid",
issuedAt:new Date().toLocaleString()
});

loadIssuedCertificates();
setIssuedHash(certHash);


// SAVE CERTIFICATE IN FIRESTORE
await setDoc(doc(db,"certificates",certHash),{

studentName: form.studentName,
studentId: form.studentId,
course: form.course,
year:form.year,
grade: form.grade,
certHash: certHash,
status:"Valid",
issuedAt:new Date().toLocaleString()

});


// verification link
const verifyURL = `http://localhost:3000/verify?hash=${certHash}`;


// generate QR
const qrImage = await QRCode.toDataURL(verifyURL);

setQrCode(qrImage);


// generate certificate PDF
generatePDF({
...form,
hash:certHash
});

alert("Certificate Issued Successfully");

}else{

alert(data.error);

}

}catch(err){

console.error(err);
alert("Backend connection error");

}

};

// ---------------- HANDLE STUDENT ID INPUT ----------------

const handleStudentId = async (id) => {

setForm({...form,studentId:id});

// only search when ID length >= 3
if(id.length < 3) return;

try{

const querySnapshot = await getDocs(collection(db,"students"));

let foundStudent = null;

querySnapshot.forEach((doc)=>{
const data = doc.data();

if(data.regNo === id){
foundStudent = data;
}
});

if(foundStudent){

setForm({
...form,
studentId:id,
studentName:foundStudent.name,
course:foundStudent.department,
year:foundStudent.year
});

}else{

alert("Student not found");

}

}catch(err){

console.error(err);

}

};

// ---------------- VERIFY ----------------

const handleVerify = async (e) => {

e.preventDefault();

if (!verifyHash || !verifyHash.startsWith("0x") || verifyHash.length !== 66) {
setVerifyResult({ error: "Invalid certificate hash format" });
return;
}

try{

const certRef = doc(db,"certificates",verifyHash);
const certSnap = await getDoc(certRef);

if(certSnap.exists()){

setVerifyResult(certSnap.data());

}else{

setVerifyResult({ error:"Certificate not found" });

}

}catch(err){

setVerifyResult({ error:"Verification failed" });

}

};


return(

<div className="dashboard">

{/* SIDEBAR */}

<div className="sidebar">

<h2>Student Certificate System</h2>

<ul>

<li onClick={()=>setPage("dashboard")}>Dashboard</li>
<li onClick={()=>setPage("students")}>Students</li>
<li onClick={()=>setPage("college")}>College</li>
<li onClick={()=>setPage("issue")}>Issue Certificate</li>
<li onClick={()=>setPage("verify")}>Verify Certificate</li>

</ul>

<button className="logout" onClick={logout}>
Logout
</button>

</div>



{/* MAIN */}

<div className="main">

{page==="dashboard" &&(

<div>

<h1>Dashboard</h1>

<div className="cardGrid">

<div className="card">
<h3>Total Students</h3>
<h2>{students.length}</h2>
<p>Registered in system</p>
</div>

<div className="card">
<h3>Certificates Issued</h3>
<h2>{issuedCount}</h2>
<p>Blockchain verified</p>
</div>

<div className="card">
<h3>System Status</h3>
<h2 style={{color:"green"}}>Active</h2>
<p>Blockchain connected</p>
</div>

<div className="card">
<h3>Verification Service</h3>
<h2 style={{color:"green"}}>Online</h2>
<p>QR verification enabled</p>
</div>

</div>


{/* Recent Students */}

<div style={{marginTop:"40px"}}>

<h2>Recent Students</h2>

<div className="studentList">

{students.slice(0,5).map((s)=>(
<div key={s.id} className="card">

<p><b>Name:</b> {s.name}</p>
<p><b>Register No:</b> {s.regNo}</p>
<p><b>Department:</b> {s.department}</p>
<p><b>Year:</b> {s.year}</p>

</div>
))}

</div>

</div>


{/* Project Information */}

<div className="systemCard">

<h2>System Information</h2>

<div className="systemInfo">

<div>
<p><b>Project:</b> Student Certificate Blockchain Verification</p>
<p><b>Technology:</b> React, Firebase, Blockchain</p>
</div>

<div>
<p><b>Version:</b> 1.0</p>
<p><b>Status:</b> Active</p>
</div>

</div>

<h3>Key Features</h3>

<div className="featureGrid">

<div className="featureItem">
<span className="featureIcon">🎓</span>
<p>Student Management</p>
</div>

<div className="featureItem">
<span className="featureIcon">🏫</span>
<p>College Management</p>
</div>

<div className="featureItem">
<span className="featureIcon">📜</span>
<p>Certificate Issuing</p>
</div>

<div className="featureItem">
<span className="featureIcon">⛓️</span>
<p>Blockchain Hash Storage</p>
</div>

<div className="featureItem">
<span className="featureIcon">🔍</span>
<p>QR Code Verification</p>
</div>

<div className="featureItem">
<span className="featureIcon">📄</span>
<p>PDF Certificate Generation</p>
</div>

</div>

</div>

</div>

)}



{page==="students" &&(

<div>

<h1>Students</h1>

<div className="form">

<input
placeholder="Student Name"
value={studentForm.name}
onChange={(e)=>setStudentForm({...studentForm,name:e.target.value})}
/>

<input
placeholder="Register No"
value={studentForm.regNo}
onChange={(e)=>setStudentForm({...studentForm,regNo:e.target.value})}
/>

<input
placeholder="Department"
value={studentForm.department}
onChange={(e)=>setStudentForm({...studentForm,department:e.target.value})}
/>

<input
placeholder="Year"
value={studentForm.year}
onChange={(e)=>setStudentForm({...studentForm,year:e.target.value})}
/>

<button onClick={addStudent}>Add Student</button>

</div>

<div className="studentList">

{students.map((s)=>(
<div key={s.id} className="card">

<p><b>Name:</b> {s.name}</p>
<p><b>Reg No:</b> {s.regNo}</p>
<p><b>Dept:</b> {s.department}</p>
<p><b>Year:</b> {s.year}</p>

</div>
))}

</div>

</div>

)}



{/* COLLEGE */}

{page==="college" &&(

<div>

<h1>College Details</h1>

<div className="form">

<input
placeholder="College Name"
value={college.name}
onChange={(e)=>setCollege({...college,name:e.target.value})}
/>

<input
placeholder="College Code"
value={college.code}
onChange={(e)=>setCollege({...college,code:e.target.value})}
/>

<input
placeholder="University"
value={college.university}
onChange={(e)=>setCollege({...college,university:e.target.value})}
/>

<input
placeholder="City"
value={college.city}
onChange={(e)=>setCollege({...college,city:e.target.value})}
/>

<button onClick={saveCollege}>Save College</button>

</div>

<br/><br/>

<div className="collegeList">

{colleges.length === 0 ? (
<p>No colleges added yet</p>
) : (

colleges.map((c)=>(
<div key={c.id} className="college-card">

<h3 className="college-title">🏫 College Information</h3>

<div className="college-grid">

<div className="college-item">
<span>Name</span>
<p>{c.name}</p>
</div>

<div className="college-item">
<span>Code</span>
<p>{c.code}</p>
</div>

<div className="college-item">
<span>University</span>
<p>{c.university}</p>
</div>

<div className="college-item">
<span>City</span>
<p>{c.city}</p>
</div>

</div>

</div>
))

)}

</div>

</div>

)}



{page==="issue" &&(

<div>

<h1>Issue Certificate</h1>

<form className="form" onSubmit={handleIssue}>

<input
placeholder="Student ID"
value={form.studentId}
onChange={(e)=>handleStudentId(e.target.value)}
/>

<input
placeholder="Student Name"
value={form.studentName}
readOnly
/>

<input
placeholder="Course"
value={form.course}
readOnly
/>

<input 
placeholder="Year"
value={form.year}
readOnly
/> 

<input
placeholder="Grade"
onChange={(e)=>setForm({...form,grade:e.target.value})}
/>

<button type="submit">Issue Certificate</button>

</form>

{issuedHash &&(
<div className="hashBox">
<b>Certificate Hash</b>
<p>{issuedHash}</p>
<img src={qrCode} alt="QR Code" />
<p>Scan to verify certificate</p>
</div>
)}

</div>

)}



{page==="verify" &&(

<div>

<h1>Verify Certificate</h1>

<div className="form">

<input
placeholder="Certificate Hash"
onChange={(e)=>setVerifyHash(e.target.value)}
/>

<button onClick={handleVerify}>Verify</button>

</div>

{verifyResult && (

<div className="verifyCard">

<h2>Certificate Verification</h2>

<p><b>Status:</b> {verifyResult.status} ✅ </p>

<p><b>Student Name:</b> {verifyResult.studentName}</p>

<p><b>Student ID:</b> {verifyResult.studentId}</p>

<p><b>Course:</b> {verifyResult.course}</p>

<p><b>Year:</b> {verifyResult.year}</p>

<p><b>Grade:</b> {verifyResult.grade}</p>

<p><b>Issued At:</b> {verifyResult.issuedAt}</p>

<p className="hash">
<b>Certificate Hash</b><br/>
{verifyResult.certHash}
</p>

</div>

)}

</div>

)}

</div>

</div>

);

}

export default Dashboard;