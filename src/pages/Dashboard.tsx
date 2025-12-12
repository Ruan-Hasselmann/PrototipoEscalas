import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";

type User = {
  id: string;
  name: string;
};

type Schedule = {
  id: string;
  date: string;
  turno?: "manha" | "noite" | null;
  roles: Record<string, string>;
};

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  /* ===== LOAD DATA ===== */
  useEffect(() => {
    async function loadData() {
      const usersSnap = await getDocs(collection(db, "users"));
      setUsers(
        usersSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as any),
        }))
      );

      const schedulesSnap = await getDocs(collection(db, "schedules"));
      setSchedules(
        schedulesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as any),
        }))
      );
    }

    loadData();
  }, []);

  /* ===== DATE HELPERS ===== */
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  function changeMonth(direction: number) {
    setSelectedDay(null);
    setCurrentDate(new Date(year, month + direction, 1));
  }

  function formatDateBR(dateStr: string) {
    const [y, m, d] = dateStr.split("-");
    return new Date(
      Number(y),
      Number(m) - 1,
      Number(d)
    ).toLocaleDateString("pt-BR");
  }

  function formatTurno(turno?: string | null) {
    if (!turno) return "";
    return turno === "manha" ? "Manhã" : "Noite";
  }

  function getSchedulesOfDay(date: string) {
    return schedules.filter((s) => s.date === date);
  }

  function getUserName(id: string) {
    return users.find((u) => u.id === id)?.name ?? "—";
  }

  const monthLabel = new Date(year, month)
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .replace(/^\w/, (c) => c.toUpperCase());

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  /* ===== STYLES ===== */
  const styles = {
    page: {
      maxWidth: 900,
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
    },
    weekHeader: {
      display: "grid",
      gridTemplateColumns: "repeat(7, 1fr)",
      gap: 10,
      marginBottom: 10,
      textAlign: "center" as const,
      fontWeight: "bold" as const,
      color: "#93c5fd",
    },
    calendar: {
      display: "grid",
      gridTemplateColumns: "repeat(7, 1fr)",
      gap: 10,
    },
    day: {
      background: "#1f2937",
      border: "1px solid #334155",
      borderRadius: 10,
      padding: 10,
      minHeight: 90,
      transition: "opacity 0.2s ease",
    },
    dayEmpty: {
      background: "transparent",
    },
    dayNumber: {
      fontWeight: "bold" as const,
      marginBottom: 6,
    },
    badge: {
      fontSize: 12,
      color: "#86efac",
    },
    modalOverlay: {
      position: "fixed" as const,
      inset: 0,
      background: "rgba(0,0,0,0.7)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 50,
    },
    modal: {
      background: "#020617",
      borderRadius: 12,
      padding: 24,
      width: "90%",
      maxWidth: 520,
      maxHeight: "80vh",
      overflowY: "auto" as const,

      scrollbarWidth: "none" as const, // ✅ Firefox
      msOverflowStyle: "none" as const, // ✅ Edge antigo
      border: "1px solid #1e293b",
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: "bold" as const,
      marginBottom: 14,
      color: "#3b82f6",
    },
    turnoTitle: {
      fontSize: 16,
      fontWeight: "bold" as const,
      color: "#93c5fd",
      marginBottom: 8,
    },
    roleRow: {
      display: "flex",
      justifyContent: "space-between",
      padding: "6px 0",
      borderBottom: "1px solid #1e293b",
      fontSize: 15,
    },
    closeBtn: {
      marginTop: 20,
      width: "100%",
      padding: 12,
      borderRadius: 8,
      border: "none",
      background: "#1e293b",
      color: "#fff",
      cursor: "pointer",
      fontSize: 16,
    },
  };

  /* ===== UI ===== */
  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <button style={styles.navBtn} onClick={() => changeMonth(-1)}>
          &lt;
        </button>
        <div style={styles.monthTitle}>{monthLabel}</div>
        <button style={styles.navBtn} onClick={() => changeMonth(1)}>
          &gt;
        </button>
      </div>

      {/* WEEK HEADER */}
      <div style={styles.weekHeader}>
        {weekDays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* CALENDAR */}
      <div style={styles.calendar}>
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} style={styles.dayEmpty} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(
            day
          ).padStart(2, "0")}`;

          const daySchedules = getSchedulesOfDay(date);
          const hasContent = daySchedules.length > 0;

          return (
            <div
              key={date}
              style={{
                ...styles.day,
                cursor: hasContent ? "pointer" : "default",
                opacity: hasContent ? 1 : 0.4,
              }}
              onClick={() => hasContent && setSelectedDay(date)}
            >
              <div style={styles.dayNumber}>{day}</div>
              {hasContent && (
                <div style={styles.badge}>
                  {daySchedules.length} escala(s)
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL */}
      {selectedDay && (
        <div
          style={styles.modalOverlay}
          onClick={() => setSelectedDay(null)}
        >
          <div
            style={styles.modal}
            className="hide-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >

            <div style={styles.modalTitle}>
              {formatDateBR(selectedDay)}
            </div>

            {getSchedulesOfDay(selectedDay)
              .sort((a, b) => {
                if (!a.turno || !b.turno) return 0;
                if (a.turno === b.turno) return 0;
                return a.turno === "manha" ? -1 : 1;
              })
              .map((schedule) => (
                <div key={schedule.id} style={{ marginBottom: 20 }}>
                  {schedule.turno && (
                    <div style={styles.turnoTitle}>
                      Turno: {formatTurno(schedule.turno)}
                    </div>
                  )}

                  {Object.entries(schedule.roles)
                    .sort(([a], [b]) =>
                      a.localeCompare(b, "pt-BR", {
                        sensitivity: "base",
                      })
                    )
                    .map(([role, uid]) => (
                      <div key={role} style={styles.roleRow}>
                        <span>{role}:</span>
                        <strong>{getUserName(uid)}</strong>
                      </div>
                    ))}
                </div>
              ))}

            <button
              style={styles.closeBtn}
              onClick={() => setSelectedDay(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
