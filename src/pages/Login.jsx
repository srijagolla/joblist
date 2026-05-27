// import { useState } from "react";
// import axios from "axios";

// function Login() {

//     const [email, setEmail] = useState("");
//     const [password, setPassword] = useState("");

//     const handleLogin = async () => {

//         try {

//             const response = await axios.post(
//                 "http://localhost:8000/login",
//                 {
//                     email: email,
//                     password: password
//                 }
//             );

//             console.log(response.data);

//             localStorage.setItem(
//                 "token",
//                 response.data
//             );

//             alert("Login Successful");

//         } catch (error) {

//             console.log(error);

//             console.log(error.response);

//             alert("Login Failed");
//         }
//     };

//     return (

//         <div style={{ textAlign: "center", marginTop: "100px" }}>

//             <h1>Login</h1>

//             <input
//                 type="email"
//                 placeholder="Email"
//                 onChange={(e) =>
//                     setEmail(e.target.value)
//                 }
//             />

//             <br /><br />

//             <input
//                 type="password"
//                 placeholder="Password"
//                 onChange={(e) =>
//                     setPassword(e.target.value)
//                 }
//             />

//             <br /><br />

//             <button onClick={handleLogin}>
//                 Login
//             </button>

//         </div>
//     );
// }

// export default Login;
