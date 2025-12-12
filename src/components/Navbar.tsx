import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const nav = useNavigate();
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <nav
      style={{
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 16px",
        borderBottom: "1px solid #1e293b",
        background: "#020617",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {/* ESQUERDA */}
      <div style={{ fontWeight: "bold", color: "#3b82f6" }}>
        Escalas
      </div>

      {/* DIREITA */}
      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={() => nav("/")}
          style={navButtonStyle}
        >
          Início
        </button>

        <button
          onClick={logout}
          style={{ ...navButtonStyle, background: "#dc2626" }}
        >
          Sair
        </button>
      </div>
    </nav>
  );
}

const navButtonStyle = {
  background: "#1f2937",
  border: "1px solid #334155",
  borderRadius: 8,
  padding: "8px 12px",
  color: "#fff",
  cursor: "pointer",
  fontSize: 14,
};
