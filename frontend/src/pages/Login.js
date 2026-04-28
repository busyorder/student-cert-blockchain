import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";

import "./login.css";

function Login(){

const navigate = useNavigate();

const [email,setEmail] = useState("");
const [password,setPassword] = useState("");

const login = async () => {

  if(!email || !password){
    alert("Enter email and password");
    return;
  }

  try{

    await signInWithEmailAndPassword(auth,email,password);

    navigate("/dashboard");

  }catch(err){

    alert("Invalid Login");

  }

};

return(

<div className="loginPage">

  <div className="loginCard">

    <h2>Admin Login</h2>
    <p className="subtitle">Student Certificate Registry</p>

    <input
    placeholder="Email Address"
    type="email"
    onChange={(e)=>setEmail(e.target.value)}
    />

    <input
    type="password"
    placeholder="Password"
    onChange={(e)=>setPassword(e.target.value)}
    />

    <button onClick={login}>Login</button>

    <p className="registerText">
      New College Admin? 
      <span onClick={()=>navigate("/register")}>
        Register Here
      </span>
    </p>

  </div>

</div>

);

}

export default Login;