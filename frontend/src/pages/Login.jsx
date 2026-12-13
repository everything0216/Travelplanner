import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Invalid email or password"
        );
      }

      // 儲存登入資訊
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify({
        id: data.id,
        email: data.email,
        nickname: data.nickname,
      }));

      // 登入成功
      navigate("/");

    } catch (error) {
      console.error("Login failed:", error);
      setError(error.message);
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
        <p className="auth-eyebrow">YOUR NEXT ADVENTURE STARTS HERE</p>
        <h1>Welcome Back</h1>
        <p className="auth-description">
          Your next journey is just a few clicks away.
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>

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
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="primary-button auth-button"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
          {!loading && <span>→</span>}
        </button>

      </form>

      <div className="auth-divider">
        <span></span>
        <p>NEW TO TRAVEL PLANNER?</p>
        <span></span>
      </div>

      <p className="auth-footer">
        Don't have an account?{" "}
        <Link to="/register">Create Account</Link>
      </p>

    </div>

    <p className="auth-bottom-text">
      Collect moments, not things.
    </p>
  </div>
);

}

export default Login;