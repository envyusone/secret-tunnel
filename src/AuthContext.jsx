import { createContext, useContext, useState } from "react";

const API = "https://fsa-jwt-practice.herokuapp.com";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState();
  const [location, setLocation] = useState("GATE");

  /**
   * Sends the username to the API 
   * If successful, saves the token and moves the user to the TABLET.
    */
  async function signup(username) {
    try {
      const response = await fetch(`${API}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: username }),
      });
      const result = await response.json();

      if (result.token) {
        setToken(result.token);
        setLocation("TABLET");
      }
    } catch (error) {
      console.error("Signup failed:", error);
    }
  }

  /**
   * Attempts to verify the stored token with the API.
   * also moves the user into the TUNNEL.
   */
  async function authenticate() {
    if (!token) {
      throw new Error("No token found. Please sign up first.");
    }

    try {
      const response = await fetch(`${API}/authenticate`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        setLocation("TUNNEL");
      } else {
        throw new Error(result.message || "Authentication failed.");
      }
    } catch (error) {
      console.error("Authentication error:", error);
      throw error;
    }
  }

  const value = { 
    token, 
    location, 
    signup, 
    authenticate 
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
}
