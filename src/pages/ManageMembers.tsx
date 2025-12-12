import { useNavigate } from "react-router-dom";

export default function ManageMembers() {
  const nav = useNavigate();

  const styles = {
    page: {
      maxWidth: 500,
      margin: "0 auto",
      padding: 20,
      textAlign: "center" as const,
      color: "#e2e8f0",
    },

    title: {
      fontSize: 28,
      fontWeight: "bold" as const,
      marginBottom: 10,
      color: "#3b82f6", // azul
    },

    subtitle: {
      opacity: 0.8,
      marginBottom: 20,
    },

    card: {
      background: "#111827",
      border: "1px solid #1e293b",
      padding: 20,
      borderRadius: 10,
      marginBottom: 25,
      textAlign: "left" as const,
      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
    },

    cardTitle: {
      color: "#3b82f6",
      fontSize: 20,
      fontWeight: "bold" as const,
      marginBottom: 6,
    },

    cardSubtitle: {
      opacity: 0.8,
      marginBottom: 16,
    },

    cardContent: {
      display: "flex",
      flexDirection: "column" as const,
      gap: 12,
    },

    row: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "10px 0",
      borderBottom: "1px solid #1e293b",
    },

    button: {
      padding: "6px 14px",
      background: "#3b82f6",
      color: "#fff",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
    },
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Gerenciar Membros</h1>
      <p style={styles.subtitle}>
        Escolha uma das ações para administrar os membros.
      </p>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Ações Disponíveis</h3>
        <p style={styles.cardSubtitle}>
          Aqui você pode adicionar novos membros, visualizar todos ou editar informações.
        </p>

        <div style={styles.cardContent}>

          {/* Adicionar Membro */}
          <div style={styles.row}>
            <span>Adicionar Membro</span>
            <button
              style={styles.button}
              onClick={() => nav("/leader/members/add")}
            >
              Abrir
            </button>
          </div>

          {/* Listar Membros */}
          <div style={styles.row}>
            <span>Listar Membros</span>
            <button onClick={() => nav("/leader/members/list")}>Abrir</button>

          </div>

        </div>
      </div>
    </div>
  );
}
