import { useState } from "react";
import { db, firebaseConfig } from "../services/firebase";
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { setDoc, doc } from "firebase/firestore";

export default function AddMember() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("member");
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

  function toggleRole(permission: string) {
    setRolesList((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    );
  }

  async function handleRegister() {
    if (!name || !email || !password) {
      alert("Preencha todos os campos obrigatórios!");
      return;
    }

    try {
      const tempApp = initializeApp(firebaseConfig, "secondary");
      const tempAuth = getAuth(tempApp);

      const res = await createUserWithEmailAndPassword(
        tempAuth,
        email,
        password
      );

      const uid = res.user.uid;

      await setDoc(doc(db, "users", uid), {
        id: uid,
        name,
        email,
        phone,
        role,
        roles: rolesList,
        createdAt: new Date(),
      });

      await tempAuth.signOut();

      alert("Membro cadastrado com sucesso!");
      window.location.href = "/leader/members";
    } catch (error: any) {
      alert("Erro: " + error.message);
    }
  }

  const styles = {
    page: {
      maxWidth: 500,
      margin: "0 auto",
      padding: 20,
      color: "#e2e8f0",
    },
    title: {
      fontSize: 28,
      fontWeight: "bold" as const,
      color: "#3b82f6",
      marginBottom: 20,
      textAlign: "center" as const,
    },
    card: {
      background: "#111827",
      border: "1px solid #1e293b",
      padding: 20,
      borderRadius: 10,
    },
    label: {
      fontWeight: "bold" as const,
      marginBottom: 6,
      display: "block",
    },
    input: {
      width: "100%",
      padding: 12,
      marginBottom: 14,
      borderRadius: 8,
      background: "#0f172a",
      color: "#fff",
      border: "1px solid #1e293b",
    },
    divider: {
      height: 1,
      background: "#1e293b",
      margin: "20px 0",
    },
    rolesTitle: {
      fontWeight: "bold" as const,
      marginBottom: 12,
      color: "#93c5fd",
    },
    checkboxList: {
      display: "flex",
      flexDirection: "column" as const,
      gap: 10,
    },
    checkboxRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      cursor: "pointer",
    },
    checkbox: {
      width: 16,
      height: 16,
      cursor: "pointer",
    },
    button: {
      width: "100%",
      padding: 14,
      marginTop: 20,
      background: "#3b82f6",
      borderRadius: 8,
      color: "#fff",
      cursor: "pointer",
      fontSize: 16,
      border: "none",
    },
    roleItem: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "8px 0",
      borderBottom: "2px solid #ff0000ff",
    },

  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Adicionar Membro</h1>

      <div style={styles.card}>
        <label style={styles.label}>Nome</label>
        <input
          style={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label style={styles.label}>Email</label>
        <input
          style={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label style={styles.label}>Senha</label>
        <input
          style={styles.input}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <label style={styles.label}>Telefone</label>
        <input
          style={styles.input}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <label style={styles.label}>Papel</label>
        <select
          style={styles.input}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="member">Membro</option>
          <option value="leader">Líder</option>
        </select>

        {/* DIVISÃO */}
        <div style={styles.divider} />

        <div style={styles.rolesTitle}>Funções do Membro</div>

        <div style={styles.checkboxList}>
          {availableRoles.map((r, index) => (
            <label
              key={r}
              style={{
                ...styles.roleItem,
                borderBottom:
                  index === availableRoles.length - 1
                    ? "none"
                    : "2px solid #1e293b",
              }}
            >
              <input
                type="checkbox"
                checked={rolesList.includes(r)}
                onChange={() => toggleRole(r)}
                style={styles.checkbox}
              />
              <span>{r.toUpperCase()}</span>
            </label>
          ))}
        </div>


        <button style={styles.button} onClick={handleRegister}>
          Cadastrar
        </button>
      </div>
    </div>
  );
}
