import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import StudentDashboard from "./StudentDashboard";
import AdminDashboard from "./AdminDashboard";
import CompanyDashboard from "./CompanyDashboard";

const Dashboard = () => {
  const { user, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" />;

  switch (userRole) {
    case "admin":
      return <AdminDashboard />;
    case "company":
      return <CompanyDashboard />;
    default:
      return <StudentDashboard />;
  }
};

export default Dashboard;
