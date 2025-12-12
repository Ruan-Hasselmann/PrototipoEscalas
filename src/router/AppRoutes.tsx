import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import LeaderPanel from "../pages/LeaderPanel";
import CreateSchedule from "../pages/CreateSchedule";
import ListSchedules from "../pages/ListSchedules";
import ManageMembers from "../pages/ManageMembers";
import EditMember from "../pages/EditMember";
import AddMember from "../pages/AddMember";
import MemberAvailability from "../pages/MemberAvailability";
import MembersList from "../pages/MembersList";
import LeaderAvailability from "../pages/LeaderAvailability";
import EditSchedule from "../pages/EditSchedule";

type GuardProps = {
  children: ReactNode;
};

export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <p>Carregando...</p>;

  function RequireAuth({ children }: GuardProps) {
    if (!user) return <Navigate to="/login" />;
    return <>{children}</>;
  }

  function RequireLeader({ children }: GuardProps) {
    if (!user) return <Navigate to="/login" />;
    if (user.role !== "leader") return <Navigate to="/" />;
    return <>{children}</>;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />

      <Route
        path="/leader/availability"
        element={
          <RequireAuth>
            <LeaderAvailability />
          </RequireAuth>
        }
      />

      <Route
        path="/availability"
        element={
          <RequireAuth>
            <MemberAvailability />
          </RequireAuth>
        }
      />

      <Route
        path="/leader"
        element={
          <RequireLeader>
            <LeaderPanel />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/create"
        element={
          <RequireLeader>
            <CreateSchedule />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/schedules"
        element={
          <RequireLeader>
            <ListSchedules />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/schedules/edit/:id"
        element={
          <RequireLeader>
            <EditSchedule />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/members"
        element={
          <RequireLeader>
            <ManageMembers />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/members/add"
        element={
          <RequireLeader>
            <AddMember />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/members/list"
        element={
          <RequireLeader>
            <MembersList />
          </RequireLeader>
        }
      />

      <Route
        path="/leader/members/edit/:id"
        element={
          <RequireLeader>
            <EditMember />
          </RequireLeader>
        }
      />
    </Routes>
  );
}
