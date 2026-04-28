import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";

import "./register.css";

function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    college: "",
    email: "",
    password: ""
  });

  const register = async () => {

    if(!form.college || !form.email || !form.password){
      alert("Please fill all fields");
      return;
    }

    try {

      const res = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      await setDoc(doc(db,"colleges",res.user.uid),{
        collegeName:form.college,
        email:form.email
      });

      alert("Registration Successful");

      navigate("/");

    } catch(err) {

      alert(err.message);

    }

  };

  return (

    <div className="registerPage">

      <div className="registerCard">

        <h2>College Admin Register</h2>
        <p className="subtitle">Create your admin account</p>

        <input
        placeholder="College Name"
        onChange={(e)=>setForm({...form,college:e.target.value})}
        />

        <input
        placeholder="Email Address"
        type="email"
        onChange={(e)=>setForm({...form,email:e.target.value})}
        />

        <input
        type="password"
        placeholder="Password"
        onChange={(e)=>setForm({...form,password:e.target.value})}
        />

        <button onClick={register}>
          Register
        </button>

        <p className="loginText">
          Already have account? 
          <span onClick={()=>navigate("/")}> Login</span>
        </p>

      </div>

    </div>

  );

}

export default Register;