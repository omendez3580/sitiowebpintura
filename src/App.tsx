import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import PinturaProSite from "./PinturaProSite";
import AdminGate from "./AdminGate";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<PinturaProSite showAdminControls={false} />} />
        <Route path="/admin" element={<AdminGate />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}