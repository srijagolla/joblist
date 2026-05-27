    // import { useState } from "react";
    // import axios from "axios";

    // function Register() {

    //     const [name, setName] = useState("");
    //     const [email, setEmail] = useState("");
    //     const [password, setPassword] = useState("");

    //     const registerUser = async () => {

    //         try {

    //             await axios.post(
    //                 "http://localhost:8000/register",
    //                 {
    //                     name,
    //                     email,
    //                     password,
    //                     role: "USER"
    //                 }
    //             );

    //             alert("Registration Successful");

    //         } catch (error) {

    //             console.log(error);

    //             alert("Registration Failed");
    //         }
    //     };

    //     return (

    //         <div style={{ textAlign: "center", marginTop: "50px" }}>

    //             <h1>Register</h1>

    //             <input
    //                 type="text"
    //                 placeholder="Name"
    //                 onChange={(e) => setName(e.target.value)}
    //             />

    //             <br /><br />

    //             <input
    //                 type="email"
    //                 placeholder="Email"
    //                 onChange={(e) => setEmail(e.target.value)}
    //             />

    //             <br /><br />

    //             <input
    //                 type="password"
    //                 placeholder="Password"
    //                 onChange={(e) => setPassword(e.target.value)}
    //             />

    //             <br /><br />

    //             <button onClick={registerUser}>
    //                 Register
    //             </button>

    //         </div>
    //     );
    // }

    // export default Register;
