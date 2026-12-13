import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Login.css";

function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            nickname,
          }),
        }
      );

      const data = await response.text();

      if (!response.ok) {
        throw new Error(data);
      }

      alert("Registration successful!");

      navigate("/login");

    } catch (error) {
      console.error("Registration failed:", error);
      setError(error.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  
return (
  <div className="auth-page">
    <div className="auth-card">

      <div className="auth-logo">
        <span className="auth-logo-icon">✈</span>
        <span>Travel Planner</span>
      </div>

      <div className="auth-heading">
        <p className="auth-eyebrow">LET'S START YOUR JOURNEY</p>
        <h1>Create Account</h1>
        <p className="auth-description">
          Create an account and start planning your next adventure.
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister}>

        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Nickname</label>
          <input
            type="text"
            placeholder="How should we call you?"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="primary-button auth-button"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Create Account"}
          {!loading && <span>→</span>}
        </button>

      </form>

      <div className="auth-divider">
        <span></span>
        <p>ALREADY A MEMBER?</p>
        <span></span>
      </div>

      <p className="auth-footer">
        Already have an account?{" "}
        <Link to="/login">Login</Link>
      </p>

    </div>

    <p className="auth-bottom-text">
      Collect moments, not things.
    </p>
  </div>
);

}

export default Register;