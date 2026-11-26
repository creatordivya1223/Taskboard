
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";

function Home() {
  const [message, setMessage] = useState("Loading...");
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    let cancelled = false;
    const loadMessage = async () => {
      try {
        const response = await api.get("/");
        if (!cancelled) {
          setMessage(response.data.message);
        }
      } catch {
        if (!cancelled) {
          setMessage("Cannot reach server");
        }
      }
    };

    loadMessage();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="welcome-card">
      <h1>TaskBoard</h1>
      <h3>{message}</h3>
      <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
        {isLoggedIn ? (
          <Link to="/boards">
            <button type="button">Go to My Boards</button>
          </Link>
        ) : (
          <>
            <Link to="/login">
              <button type="button">Login</button>
            </Link>
            <Link to="/register">
              <button type="button">Register</button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default Home;
