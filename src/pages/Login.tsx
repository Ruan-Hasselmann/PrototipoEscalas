import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../services/firebase";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* ===== CONFIGURAÇÕES ANTI-SPAM ===== */
const RESET_COOLDOWN_SECONDS = 60;
const RESET_MAX_ATTEMPTS = 3;
const RESET_WINDOW_MINUTES = 15;

export default function Login() {
  const nav = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [resetCooldown, setResetCooldown] = useState(0);

  /* ===== REDIRECIONA APÓS LOGIN ===== */
  useEffect(() => {
    if (user) {
      nav("/", { replace: true });
    }
  }, [user, nav]);

  /* ===== COOLDOWN TIMER ===== */
  useEffect(() => {
    if (resetCooldown <= 0) return;

    const t = setInterval(() => {
      setResetCooldown((s) => s - 1);
    }, 1000);

    return () => clearInterval(t);
  }, [resetCooldown]);

  /* ===== HELPERS RESET ===== */
  function getResetKey(emailStr: string) {
    return `reset_pw_${emailStr.trim().toLowerCase()}`;
  }

  function canSendReset(emailStr: string) {
    const key = getResetKey(emailStr);
    const raw = localStorage.getItem(key);
    const now = Date.now();

    const data: { attempts: number[] } = raw
      ? JSON.parse(raw)
      : { attempts: [] };

    const windowMs = RESET_WINDOW_MINUTES * 60 * 1000;

    data.attempts = data.attempts.filter(
      (ts) => now - ts <= windowMs
    );

    if (data.attempts.length >= RESET_MAX_ATTEMPTS) {
      return {
        ok: false,
        waitMinutes: Math.ceil(
          (windowMs - (now - data.attempts[0])) / 60000
        ),
      };
    }

    return { ok: true, waitMinutes: 0 };
  }

  function recordResetAttempt(emailStr: string) {
    const key = getResetKey(emailStr);
    const raw = localStorage.getItem(key);
    const now = Date.now();

    const data: { attempts: number[] } = raw
      ? JSON.parse(raw)
      : { attempts: [] };

    data.attempts.push(now);
    localStorage.setItem(key, JSON.stringify(data));
  }

  /* ===== LOGIN ===== */
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email || !password) {
      setError("Informe e-mail e senha.");
      return;
    }

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      // ❌ não redireciona aqui
      // ✅ o useEffect fará isso quando user atualizar
    } catch {
      setError("E-mail ou senha inválidos.");
    } finally {
      setLoading(false);
    }
  }

  /* ===== RESET DE SENHA ===== */
  async function handleForgotPassword() {
    setError(null);
    setMessage(null);

    const emailValue = email.trim().toLowerCase();

    if (!emailValue) {
      setError("Informe seu e-mail para recuperar a senha.");
      return;
    }

    if (resetCooldown > 0) {
      setError(`Aguarde ${resetCooldown}s para tentar novamente.`);
      return;
    }

    const allowed = canSendReset(emailValue);
    if (!allowed.ok) {
      setError(
        `Muitas tentativas. Tente novamente em cerca de ${allowed.waitMinutes} min.`
      );
      return;
    }

    try {
      await sendPasswordResetEmail(auth, emailValue);
      recordResetAttempt(emailValue);
      setResetCooldown(RESET_COOLDOWN_SECONDS);

      setMessage(
        "Verifique sua caixa de SPAM. Se este e-mail estiver cadastrado, você receberá instruções para redefinir sua senha."
      );
    } catch {
      setMessage(
        "Verifique sua caixa de SPAM. Se este e-mail estiver cadastrado, você receberá instruções para redefinir sua senha."
      );
    }
  }

  /* ===== UI ===== */
  if (authLoading) return null;

  return (
    <div className="center-page">
      <h1>Entrar</h1>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <div style={{ color: "#f87171", marginBottom: 10 }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{ color: "#86efac", marginBottom: 10 }}>
            {message}
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Entrando..." : "Login"}
        </button>

        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={resetCooldown > 0}
          style={{
            marginTop: 10,
            background: "none",
            border: "none",
            color: resetCooldown > 0 ? "#64748b" : "#3b82f6",
            cursor: resetCooldown > 0 ? "not-allowed" : "pointer",
            width: "100%",
          }}
        >
          {resetCooldown > 0
            ? `Aguarde ${resetCooldown}s`
            : "Esqueci minha senha"}
        </button>

        <p style={{ textAlign: "center", marginTop: 12 }}>
          Não tem conta?
          <Link to="/register"> Criar conta</Link>
        </p>
      </form>
    </div>
  );
}
