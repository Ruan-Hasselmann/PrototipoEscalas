import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

type AvailabilityMonth = Record<string, string[]>;
type AvailabilityMap = Record<string, AvailabilityMonth>;

export default function MemberAvailability() {
  const { user } = useAuth();
  if (!user) return <p>Carregando...</p>;
  const uid = user.uid;

  const [availability, setAvailability] = useState<AvailabilityMap>({});
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // modal domingo
  const [selectedSunday, setSelectedSunday] = useState<string | null>(null);
  const [selectedTurnos, setSelectedTurnos] = useState<string[]>([]);

  /* ===== LOAD ===== */
  useEffect(() => {
    async function loadAvailability() {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        setAvailability((snap.data() as any).availability || {});
      }
    }
    loadAvailability();
  }, [uid]);

  /* ===== DATE ===== */
  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();
  const monthNumber = monthIndex + 1;
  const monthKey = `${year}-${String(monthNumber).padStart(2, "0")}`;

  const monthLabel = new Date(year, monthIndex)
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .replace(/^\w/, (c) => c.toUpperCase());

  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();

  const monthAvailability = availability[monthKey] || {};

  /* ===== HELPERS ===== */
  function changeMonth(delta: number) {
    setCurrentMonth(new Date(year, monthIndex + delta, 1));
  }

  function isSunday(dateStr: string) {
    return new Date(dateStr + "T00:00:00").getDay() === 0;
  }

  function toggleDay(day: number) {
    const dateStr = `${monthKey}-${String(day).padStart(2, "0")}`;

    if (isSunday(dateStr)) {
      setSelectedSunday(dateStr);
      setSelectedTurnos(monthAvailability[dateStr] || []);
      return;
    }

    const newMonth = { ...monthAvailability };

    if (newMonth[dateStr]) delete newMonth[dateStr];
    else newMonth[dateStr] = ["DIA"];

    setAvailability((prev) => ({
      ...prev,
      [monthKey]: newMonth,
    }));
  }

  function toggleTurno(turno: "MANHÃ" | "NOITE") {
    setSelectedTurnos((prev) =>
      prev.includes(turno) ? prev.filter((t) => t !== turno) : [...prev, turno]
    );
  }

  function saveSunday() {
    if (!selectedSunday) return;

    const newMonth = { ...monthAvailability };

    if (selectedTurnos.length === 0) delete newMonth[selectedSunday];
    else newMonth[selectedSunday] = selectedTurnos;

    setAvailability((prev) => ({
      ...prev,
      [monthKey]: newMonth,
    }));

    setSelectedSunday(null);
    setSelectedTurnos([]);
  }

  async function save() {
    await updateDoc(doc(db, "users", uid), { availability });
    alert("Disponibilidade salva com sucesso!");
  }

  const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  /* ===== UI ===== */
  return (
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 20,
        color: "#e2e8f0",
      }}
    >
      <h1 style={{ fontSize: 26, marginBottom: 20, color: "#3b82f6" }}>
        Minha Disponibilidade
      </h1>

      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <button
          style={navBtn}
          onClick={() => changeMonth(-1)}
        >
          &lt;
        </button>

        <div style={{ fontSize: 22, fontWeight: "bold" }}>{monthLabel}</div>

        <button
          style={navBtn}
          onClick={() => changeMonth(1)}
        >
          &gt;
        </button>
      </div>

      {/* WEEK HEADER */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 10,
          marginBottom: 10,
          textAlign: "center",
          fontWeight: "bold",
          color: "#93c5fd",
        }}
      >
        {weekdays.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      {/* CALENDAR */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 10,
        }}
      >
        {Array.from({ length: firstWeekday }).map((_, i) => (
          <div key={i} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${monthKey}-${String(day).padStart(2, "0")}`;
          const selected = !!monthAvailability[dateStr];

          return (
            <div
              key={day}
              onClick={() => toggleDay(day)}
              style={{
                background: selected ? "#ef4444" : "#1f2937",
                border: "1px solid #334155",
                borderRadius: 10,
                padding: 12,
                minHeight: 90,
                cursor: "pointer",
              }}
            >
              <div style={{ fontWeight: "bold", fontSize: 18 }}>{day}</div>

              {Array.isArray(monthAvailability[dateStr]) &&
                monthAvailability[dateStr]?.includes("MANHÃ") && (
                  <div style={{ fontSize: 12, color: "#fca5a5" }}>Manhã</div>
                )}

              {Array.isArray(monthAvailability[dateStr]) &&
                monthAvailability[dateStr]?.includes("NOITE") && (
                  <div style={{ fontSize: 12, color: "#fca5a5" }}>Noite</div>
                )}
            </div>
          );
        })}
      </div>

      <button
        onClick={save}
        style={{
          marginTop: 20,
          width: "100%",
          padding: 12,
          borderRadius: 8,
          background: "#3b82f6",
          border: "none",
          color: "#fff",
          fontSize: 16,
          cursor: "pointer",
        }}
      >
        Salvar
      </button>

      {/* MODAL DOMINGO */}
      {selectedSunday && (
        <div style={modalOverlay}>
          <div style={modal}>
            <strong>Indisponível no domingo</strong>

            <label>
              <input
                type="checkbox"
                checked={selectedTurnos.includes("MANHÃ")}
                onChange={() => toggleTurno("MANHÃ")}
              />{" "}
              Manhã
            </label>

            <br />

            <label>
              <input
                type="checkbox"
                checked={selectedTurnos.includes("NOITE")}
                onChange={() => toggleTurno("NOITE")}
              />{" "}
              Noite
            </label>

            <button onClick={saveSunday} style={{ marginTop: 12 }}>
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== STYLES ===== */
const navBtn = {
  width: 80,
  padding: 10,
  borderRadius: 8,
  border: "1px solid #1e293b",
  background: "#1f2937",
  color: "#fff",
  cursor: "pointer",
  fontSize: 18,
};

const modalOverlay = {
  position: "fixed" as const,
  inset: 0,
  background: "rgba(0,0,0,0.7)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 50,
};

const modal = {
  background: "#020617",
  padding: 20,
  borderRadius: 12,
  width: "90%",
  maxWidth: 320,
  border: "1px solid #1e293b",
};
