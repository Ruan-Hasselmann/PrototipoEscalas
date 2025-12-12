import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../services/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function EditMember() {
  const { id } = useParams();
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("membro");
  const [rolesList, setRolesList] = useState<string[]>([]);

  const availableRoles = [
    "Supervisão",
    "Som",
    "Projeção",
    "Luz",
    "Mesa",
    "Câmera",
    "Foto",
    "Takes",
    "Stories",
  ];

  useEffect(() => {
    async function loadMember() {
      const ref = doc(db, "users", id!);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();

        setName(data.name || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setRole(data.role || "membro");
        setRolesList(data.roles || []);
      }
    }

    loadMember();
  }, [id]);

  function toggleRole(permission: string) {
    if (role === "membro") return; // membro não pode ter funções

    setRolesList((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    );
  }

  async function handleSave() {
    if (!name.trim()) {
      alert("Nome não pode ser vazio");
      return;
    }

    const ref = doc(db, "users", id!);

    await updateDoc(ref, {
      name,
      email,
      phone,
      role,
      roles: rolesList, // continua salvando funções normalmente
    });

    alert("Membro atualizado com sucesso!");
    nav("/leader/members");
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
      marginBottom: 20,
      color: "#3b82f6",
    },
    card: {
      background: "#111827",
      border: "1px solid #1e293b",
      padding: 20,
      borderRadius: 10,
      textAlign: "left" as const,
    },
    label: {
      marginBottom: 6,
      fontWeight: "bold" as const,
    },
    input: {
      width: "100%",
      padding: 10,
      borderRadius: 8,
      border: "1px solid #1e293b",
      background: "#0f172a",
      color: "#fff",
      marginBottom: 16,
    },
    checkboxRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 12,
      opacity: role === "membro" ? 0.5 : 1,
    },
    saveButton: {
      width: "100%",
      padding: 12,
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      marginTop: 20,
      fontSize: 16,
      background: "#3b82f6",
      color: "#fff",
    },
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Editar Membro</h1>

      <div style={styles.card}>
        <label style={styles.label}>Nome</label>
        <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />

        <label style={styles.label}>Email</label>
        <input style={styles.input} value={email} onChange={(e) => setEmail(e.target.value)} />

        <label style={styles.label}>Telefone</label>
        <input style={styles.input} value={phone} onChange={(e) => setPhone(e.target.value)} />

        <label style={styles.label}>Papel</label>
        <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="membro">Membro</option>
          <option value="leader">Líder</option>
        </select>

        <label style={styles.label}>Funções (Som, Luz, Mesa...)</label>

        {availableRoles.map((r) => (
          <div key={r} style={styles.checkboxRow}>
            <span>{r}</span>
            <input
              type="checkbox"
              disabled={role === "membro"}
              checked={rolesList.includes(r)}
              onChange={() => toggleRole(r)}
            />
          </div>
        ))}

        <button style={styles.saveButton} onClick={handleSave}>
          Salvar
        </button>
      </div>
    </div>
  );
}
