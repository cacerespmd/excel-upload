import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import { loginSuccess } from "../features/auth/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      const response = await API.post("/super-admin/login", {
        username,
        password,
      });

      console.log("Login response:", response.data);

      if (response.data.success) {
        const user = response.data.data;
        const userType = response.data.user_type;
        const token = response.data.token;

        // Save authentication token
        localStorage.setItem("token", token);

        // Save login information to Redux
        dispatch(
          loginSuccess({
            user,
            userType,
          }),
        );

        // Redirect based on user type
        if (userType === "super_admin") {
          navigate("/superadmin/dashboard");
        } else {
          navigate("/home");
        }
      }
    } catch (error) {
      console.error(error);

      setError(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit} className="w-96 space-y-4">
        <h1 className="text-2xl font-bold">Login</h1>

        {error && (
          <div className="rounded bg-red-100 p-2 text-red-600">{error}</div>
        )}

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full rounded border p-2"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border p-2"
        />

        <button
          type="submit"
          className="w-full rounded bg-black p-2 text-white"
        >
          Login
        </button>
      </form>
    </div>
  );
}
