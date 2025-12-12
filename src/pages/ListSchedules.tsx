import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function ListSchedules() {
  const nav = useNavigate();

  const [schedules, setSchedules] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  /* ===== LOAD DATA ===== */
  useEffect(() => {
    async function load() {
      const usersSnap = await getDocs(collection(db, "users"));
      setMembers(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const sSnap = await getDocs(
        query(collection(db, "schedules"), orderBy("date", "asc"))
      );

      setSchedules(
        sSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    }

    load();
  }, []);

  /* ===== DATE HELPERS ===== */
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-11

  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthLabel = new Date(year, month)
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .replace(/^\w/, (c) => c.toUpperCase());

  function changeMonth(direction: number) {
    setCurrentDate(new Date(year, month + direction, 1));
  }

  function getMemberName(uid: string) {
    return members.find((m) => m.id === uid)?.name ?? "—";
  }

  async function remove(id: string) {
    if (!confirm("Remover escala?")) return;
    await deleteDoc(doc(db, "schedules", id));
    setSchedules((p) => p.filter((s) => s.id !== id));
  }

  const filteredSchedules = schedules.filter((s) =>
    s.date?.startsWith(monthKey)
  );

  /* ===== STYLES ===== */
  const styles = {
    page: {
      maxWidth: 700,
      margin: "0 auto",
      padding: 20,
      color: "#e2e8f0",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
    navBtn: {
      width: 80,
      padding: 10,
      borderRadius: 8,
      border: "1px solid #1e293b",
      background: "#1f2937",
      color: "#fff",
      cursor: "pointer",
      fontSize: 18,
    },
    monthTitle: {
      fontSize: 22,
      fontWeight: "bold" as const,
      color: "#93c5fd",
    },
  };

  return (
    <div style={styles.page}>
      <h1>Escalas</h1>

      {/* ===== HEADER IGUAL DASHBOARD ===== */}
      <div style={styles.header}>
        <button style={styles.navBtn} onClick={() => changeMonth(-1)}>
          &lt;
        </button>

        <div style={styles.monthTitle}>{monthLabel}</div>

        <button style={styles.navBtn} onClick={() => changeMonth(1)}>
          &gt;
        </button>
      </div>

      {filteredSchedules.length === 0 && (
        <p style={{ opacity: 0.7 }}>
          Nenhuma escala encontrada para este mês.
        </p>
      )}

      {filteredSchedules.map((schedule) => (
        <div key={schedule.id} className="card">
          <h2 style={{ marginBottom: 10 }}>
            {new Date(schedule.date).toLocaleDateString("pt-BR")}
          </h2>

          <div className="card-content">
            {Object.entries(schedule.roles)
              .sort(([a], [b]) =>
                a.localeCompare(b, "pt-BR", { sensitivity: "base" })
              )
              .map(([role, uid]) => (
                <div
                  key={role}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderBottom: "1px solid #333",
                  }}
                >
                  <strong>{role.toUpperCase()}</strong>
                  <span>{getMemberName(uid as string)}</span>
                </div>
              ))}
          </div>

          <div
            style={{
              marginTop: 12,
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <button
              onClick={() => nav(`/leader/schedules/edit/${schedule.id}`)}
              style={{ width: "50%" }}
            >
              Editar
            </button>

            <button
              onClick={() => remove(schedule.id)}
              style={{ width: "50%", backgroundColor: "#a00" }}
            >
              Excluir
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
