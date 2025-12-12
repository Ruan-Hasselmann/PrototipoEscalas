import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";

type Member = {
  id: string;
  name: string;
  availability?: Record<string, Record<string, string[]>>;
};

type Schedule = {
  id: string;
  date: string;
  turno?: "manha" | "noite" | null;
  roles: Record<string, string>;
};

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function LeaderAvailability() {
  const [members, setMembers] = useState<Member[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  /* ===== LOAD DATA ===== */
  useEffect(() => {
    async function loadData() {
      const usersSnap = await getDocs(collection(db, "users"));
      setMembers(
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

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthLabel = new Date(year, month)
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .replace(/^\w/, (c) => c.toUpperCase());

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  function changeMonth(direction: number) {
    setSelectedDay(null);
    setCurrentDate(new Date(year, month + direction, 1));
  }

  /* ===== HELPERS ===== */
  function getSchedulesOfDay(date: string) {
    return schedules.filter((s) => s.date === date);
  }

  function getUnavailableMembers(date: string) {
    const monthKey = date.slice(0, 7);
    return members.filter((m) => !!m.availability?.[monthKey]?.[date]);
  }

  function getMemberName(id: string) {
    return members.find((m) => m.id === id)?.name ?? "—";
  }

  function formatTurno(turno?: "manha" | "noite" | null) {
    if (!turno) return "";
    return turno === "manha" ? "Manhã" : "Noite";
  }

  /* ===== STYLES (IGUAL DASHBOARD) ===== */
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
    unavailableBadge: {
      fontSize: 12,
      color: "#fca5a5",
    },

    /* ===== MODAL ===== */
    modalOverlay: {
      position: "fixed" as const,
      inset: 0,
      background: "rgba(0,0,0,0.7)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 50,
      padding: 14,
    },
    modal: {
      background: "#020617",
      borderRadius: 12,
      padding: 24,
      width: "100%",
      maxWidth: 560,
      maxHeight: "82vh",
      overflowY: "auto" as const,
      border: "1px solid #1e293b",
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: "bold" as const,
      marginBottom: 12,
      color: "#3b82f6",
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "bold" as const,
      marginBottom: 10,
    },
    divider: {
      height: 1,
      background: "#1e293b",
      margin: "14px 0",
    },
    itemLine: {
      display: "flex",
      justifyContent: "space-between",
      padding: "6px 0",
      borderBottom: "1px solid #1e293b",
      fontSize: 15,
    },
    leftText: { fontWeight: "bold" as const },
    rightText: {padding: "0px 20px", opacity: 1, fontWeight: "bold" },
    closeBtn: {
      width: "100%",
      padding: 12,
      borderRadius: 8,
      border: "none",
      background: "#1e293b",
      color: "#fff",
      cursor: "pointer",
      fontSize: 16,
      marginTop: 12,
    },
  };

  return (
    <div style={styles.page}>
      {/* CSS local – scroll invisível */}
      <style>{`
        .hide-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* HEADER */}
      <div style={styles.header}>
        <button style={styles.navBtn} onClick={() => changeMonth(-1)}>&lt;</button>
        <div style={styles.monthTitle}>{monthLabel}</div>
        <button style={styles.navBtn} onClick={() => changeMonth(1)}>&gt;</button>
      </div>

      {/* WEEK DAYS */}
      <div style={styles.weekHeader}>
        {weekDays.map((d) => <div key={d}>{d}</div>)}
      </div>

      {/* CALENDAR */}
      <div style={styles.calendar}>
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} style={styles.dayEmpty} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const hasContent =
            getSchedulesOfDay(date).length > 0 ||
            getUnavailableMembers(date).length > 0;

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
              {getSchedulesOfDay(date).length > 0 && (
                <div style={styles.badge}>
                  {getSchedulesOfDay(date).length} escala(s)
                </div>
              )}
              {getUnavailableMembers(date).length > 0 && (
                <div style={styles.unavailableBadge}>
                  {getUnavailableMembers(date).length} indisponível(is)
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL */}
      {selectedDay && (
        <div style={styles.modalOverlay} onClick={() => setSelectedDay(null)}>
          <div
            style={styles.modal}
            className="hide-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalTitle}>
              {new Date(selectedDay + "T12:00:00").toLocaleDateString("pt-BR")}
            </div>

            {getUnavailableMembers(selectedDay).length > 0 && (
              <>
                <div style={styles.sectionTitle}>Indisponíveis</div>
                {getUnavailableMembers(selectedDay).map((m) => {
                  const mk = selectedDay.slice(0, 7);
                  const t = m.availability?.[mk]?.[selectedDay] || [];
                  return (
                    <div key={m.id} style={styles.itemLine}>
                      <span style={styles.leftText}>{m.name}: </span>
                      <span style={styles.rightText}>
                        {t.length ? t.join(" / ") : "Dia"}
                      </span>
                    </div>
                  );
                })}
                <div style={styles.divider} />
              </>
            )}

            {getSchedulesOfDay(selectedDay).length > 0 && (
              <>
                <div style={styles.sectionTitle}>Escalas</div>
                {getSchedulesOfDay(selectedDay).map((s) => (
                  <div key={s.id} style={{ marginBottom: 14 }}>
                    {s.turno && (
                      <div style={{ color: "#93c5fd", marginBottom: 8 }}>
                        Turno: {formatTurno(s.turno)}
                      </div>
                    )}
                    {Object.entries(s.roles).map(([r, uid]) => (
                      <div key={r} style={styles.itemLine}>
                        <span style={styles.leftText}>{r}: </span>
                        <span style={styles.rightText}>{getMemberName(uid)}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )}

            <button style={styles.closeBtn} onClick={() => setSelectedDay(null)}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
