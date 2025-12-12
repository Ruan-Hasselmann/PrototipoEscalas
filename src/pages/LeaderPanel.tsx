import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LeaderPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Painel do Líder</h1>
      <p style={styles.subtitle}>
        Bem-vindo, {user?.name || "Líder"} 👋
      </p>

      <div style={styles.list}>
        <div
          style={styles.card}
          onClick={() => navigate("/leader/create")}
        >
          <h3 style={styles.cardTitle}>Criar Escala</h3>
          <p style={styles.cardSubtitle}>
            Monte a escala do culto e distribua funções.
          </p>
        </div>

        <div
          style={styles.card}
          onClick={() => navigate("/leader/members")}
        >
          <h3 style={styles.cardTitle}>Gerenciar Membros</h3>
          <p style={styles.cardSubtitle}>
            Adicione, remova ou edite membros e papéis.
          </p>
        </div>

        <div
          style={styles.card}
          onClick={() => navigate("/leader/availability")}
        >
          <h3 style={styles.cardTitle}>Indisponibilidade</h3>
          <p style={styles.cardSubtitle}>
            Veja quando os membros podem servir.
          </p>
        </div>

        <div style={styles.card}
        onClick={() => navigate("/leader/schedules")}>
          <h3 style={styles.cardTitle}>Histórico</h3>
          <p style={styles.cardSubtitle}>
            Consulte escalas passadas e registros.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 900,
    margin: "0 auto",
    padding: 20,
    color: "#e5e7eb",
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center" as const,
  },
  subtitle: {
    textAlign: "center" as const,
    opacity: 0.8,
    marginBottom: 30,
  },
  list: {
    display: "flex",
    flexDirection: "column" as const,
    gap: 16,
  },
  card: {
    background: "#0b1220",
    border: "1px solid #1f2a37",
    borderRadius: 14,
    padding: 22,
    cursor: "pointer",
  },
  cardTitle: {
    color: "#3b82f6",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  cardSubtitle: {
    opacity: 0.7,
    fontSize: 14,
  },
};
