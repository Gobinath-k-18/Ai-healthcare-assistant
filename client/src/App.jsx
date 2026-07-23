import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("Checking backend...");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/health");
        const data = await response.json();
        setMessage(data.message);
      } catch (error) {
        setMessage("Backend connection failed");
      }
    };

    checkBackend();
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>AI Powered Smart Healthcare Assistant</h1>
      <h2>{message}</h2>
    </div>
  );
}

export default App;