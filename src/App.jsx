import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Home from "./pages/Home";
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public */}
                <Route path="/" element={<Login />} />

                {/* Protected */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/home" element={<Home />} />

                    <Route
                        path="/superadmin/dashboard"
                        element={<SuperAdminDashboard />}
                    />
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default App;