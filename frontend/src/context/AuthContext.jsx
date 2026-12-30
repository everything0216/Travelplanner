import "../styles/Auth.css";
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sessionExpired, setSessionExpired] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Restore notification after page refresh
    if (sessionStorage.getItem("sessionExpired") === "true") {
        setSessionExpired(true);
    }

    const handleExpired = () => {
        setSessionExpired(true);
    };

    window.addEventListener(
        "auth:session-expired",
        handleExpired
    );

    return () => {
        window.removeEventListener(
        "auth:session-expired",
        handleExpired
        );
    };
    }, []);

    const handleRelogin = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("sessionExpired");

    setSessionExpired(false);
    navigate("/login", { replace: true });
    };
  return (
    <AuthContext.Provider
      value={{
        sessionExpired,
        showSessionExpired: () => setSessionExpired(true),
        handleRelogin,
      }}
    >
      {children}

      {sessionExpired && (
        <div className="session-expired-overlay">
          <div className="session-expired-modal">
            <div className="session-expired-icon">
              <span>!</span>
            </div>

            <h2>Session Expired</h2>

            <p>
              Your login session has expired.
              Please log in again to continue
              using Travel Planner.
            </p>

            <button
              type="button"
              className="session-expired-button"
              onClick={handleRelogin}
            >
              Return to Login
            </button>

            <span className="session-expired-note">
              Your travel data is safely stored.
            </span>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
