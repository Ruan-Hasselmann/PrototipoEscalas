import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const nav = useNavigate();
  const { user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("member");
  const [name, setName] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", userCred.user.uid), {
        name,
        role,
        createdAt: new Date(),
      });

      nav("/");
    } catch (err) {
      alert("Erro ao registrar");
      console.error(err);
    }
  }

  return (
    <div className="center-page">
      <h1>Cadastrar</h1>

      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Nome"
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="E-mail"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Senha"
          onChange={(e) => setPassword(e.target.value)}
        />

        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="member">Membro</option>
          <option value="leader">Líder</option>
        </select>

        <button type="submit">Criar conta</button>

        <p style={{ textAlign: "center", marginTop: 12 }}>
          Já tem conta?
          <Link to="/login"> Fazer login</Link>
        </p>
      </form>
    </div>
  );
}
