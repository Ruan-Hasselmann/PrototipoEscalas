import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

type Member = {
  id: string;
  name: string;
  email?: string;
  role?: "leader" | "member";
  phone?: string;
};

export default function MembersList() {
  const nav = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    async function loadMembers() {
      const snap = await getDocs(collection(db, "users"));

      const list: Member[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Member, "id">),
      }));

      list.sort((a, b) =>
        a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
      );

      setMembers(list);
    }

    loadMembers();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir este membro?")) return;

    await deleteDoc(doc(db, "users", id));
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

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
      color: "#3b82f6",
    },
    card: {
      background: "#111827",
      border: "1px solid #1e293b",
      padding: 20,
      borderRadius: 10,
      marginBottom: 20,
      textAlign: "left" as const,
    },
    memberName: {
      fontSize: 18,
      fontWeight: "bold" as const,
      color: "#3b82f6",
    },
    row: {
      display: "flex",
      justifyContent: "space-between",
      padding: "8px 0",
      borderBottom: "1px solid #1e293b",
    },
    smallButton: {
      padding: "6px 12px",
      background: "#3b82f6",
      color: "#fff",
      borderRadius: 6,
      cursor: "pointer",
    },
    deleteButton: {
      padding: "6px 12px",
      background: "#dc2626",
      color: "#fff",
      borderRadius: 6,
      cursor: "pointer",
    },
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Membros</h1>

      {members.map((m) => (
        <div key={m.id} style={styles.card}>
          <h3 style={styles.memberName}>{m.name}</h3>
          {m.email && <p style={{ opacity: 0.8 }}>{m.email}</p>}

          <div style={{ marginTop: 12 }}>
            <div style={styles.row}>
              <span>Papel:</span>
              <strong>{m.role === "leader" ? "Líder" : "Membro"}</strong>
            </div>

            {m.phone && (
              <div style={styles.row}>
                <span>Telefone:</span>
                <strong>{m.phone}</strong>
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 14,
            }}
          >
            <button
              style={styles.smallButton}
              onClick={() => nav(`/leader/members/edit/${m.id}`)}
            >
              Editar
            </button>

            <button
              style={styles.deleteButton}
              onClick={() => handleDelete(m.id)}
            >
              Excluir
            </button>
          </div>
        </div>
      ))}

      {members.length === 0 && <p>Nenhum membro encontrado.</p>}
    </div>
  );
}
