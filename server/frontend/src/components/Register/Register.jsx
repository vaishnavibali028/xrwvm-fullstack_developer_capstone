
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const register = async (e) => {
    e.preventDefault();

    const register_url = window.location.origin + "/djangoapp/register";

    try {
      const res = await fetch(register_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName,
          password,
          firstName,
          lastName,
          email,
        }),
      });

      const json = await res.json();

      if (res.ok && json.status) {
        sessionStorage.setItem("username", json.userName);
        alert("Registration successful!");
        navigate("/dealers");
      } else if (json.error === "Already Registered") {
        alert("This username is already registered.");
      } else {
        alert(json.error || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Unable to connect to the registration server.");
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "16px",
    boxSizing: "border-box",
  };

  return (
    <div>
      <nav
        style={{
          backgroundColor: "darkturquoise",
          height: "1in",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
        }}
      >
        <h2 style={{ margin: 0 }}>Dealerships</h2>

        <Link
          to="/"
          style={{
            marginLeft: "40px",
            fontSize: "larger",
            color: "black",
            textDecoration: "none",
          }}
        >
          Home
        </Link>
      </nav>

      <div
        style={{
          maxWidth: "450px",
          margin: "50px auto",
          padding: "30px",
          border: "1px solid #ddd",
          borderRadius: "10px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2>Sign Up</h2>

          <span
            onClick={() => navigate("/")}
            style={{ cursor: "pointer", fontSize: "22px" }}
          >
            ✕
          </span>
        </div>

        <hr />

        <form onSubmit={register}>
          <input
            type="text"
            placeholder="Username"
            style={inputStyle}
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="First Name"
            style={inputStyle}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Last Name"
            style={inputStyle}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            style={inputStyle}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="submit"
            value="Register"
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "darkturquoise",
              border: "none",
              borderRadius: "6px",
              fontSize: "18px",
              cursor: "pointer",
            }}
          />
        </form>

        <p style={{ textAlign: "center", marginTop: "15px" }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
