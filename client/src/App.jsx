import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AddExpense from "./pages/AddExpense";
import CreateGroup from "./pages/createGroup";
import RecentExpenses from "./pages/recentExpense";

// NEW PAGES
import Groups from "./pages/Groups";              // My Groups list page
import GroupDetails from "./pages/GroupDetails";  // Single group details page

function App() {
  return (
    <Router>
      <Routes>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Main dashboard pages */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-expense" element={<AddExpense />} />
        <Route path="/create-group" element={<CreateGroup />} />
        <Route path="/expenses" element={<RecentExpenses />} />

        {/* GROUP SYSTEM */}
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/:groupId" element={<GroupDetails />} />

      </Routes>
    </Router>
  );
}

export default App;
