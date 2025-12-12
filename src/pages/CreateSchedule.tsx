import { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";

const MAX_ESCALAS_MES = 2;

type Turno = "manha" | "noite";

export default function CreateSchedule() {
  const [date, setDate] = useState("");
  const [turno, setTurno] = useState<Turno | "">("");
  const [members, setMembers] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [overloadWarnings, setOverloadWarnings] =
    useState<Record<string, number>>({});

  const rolesList = [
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

  const [roles, setRoles] = useState<Record<string, string>>({
    Supervisão: "",
    Som: "",
    Projeção: "",
    Luz: "",
    Mesa: "",
    Câmera: "",
    Foto: "",
    Takes: "",
    Stories: "",
  });

  /* ===== LOAD ===== */
  useEffect(() => {
    async function load() {
      const usersSnap = await getDocs(collection(db, "users"));
      setMembers(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const schSnap = await getDocs(collection(db, "schedules"));
      setSchedules(schSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
    load();
  }, []);

  /* ===== HELPERS ===== */

  const isSunday = () =>
    date ? new Date(date + "T00:00:00").getDay() === 0 : false;

  function hasAvailabilityConflict(member: any) {
    if (!member?.availability || !date) return false;

    const monthKey = date.slice(0, 7);
    const dayAvailability = member.availability?.[monthKey]?.[date];
    if (!dayAvailability) return false;

    if (dayAvailability.includes("dia")) return true;
    if (isSunday() && turno && dayAvailability.includes(turno)) return true;

    return false;
  }

  function hasScheduleConflict(memberId: string) {
    return schedules.some((s) => {
      if (s.date !== date) return false;
      if (isSunday() && s.turno !== turno) return false;
      return Object.values(s.roles || {}).includes(memberId);
    });
  }

  async function countInMonth(memberId: string) {
    const mk = date.slice(0, 7);
    let count = 0;

    schedules.forEach((s) => {
      if (s.date?.startsWith(mk)) {
        if (Object.values(s.roles || {}).includes(memberId)) count++;
      }
    });

    return count;
  }

  /* ===== SELECT ===== */

  async function handleSelectRole(role: string, memberId: string) {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    if (hasAvailabilityConflict(member) || hasScheduleConflict(memberId)) {
      alert("Membro indisponível ou já escalado neste turno.");
      return;
    }

    const count = await countInMonth(memberId);
    setOverloadWarnings((p) => ({ ...p, [role]: count }));

    setRoles((p) => ({ ...p, [role]: memberId }));
  }

  /* ===== AUTOFILL ===== */

  async function autoFill() {
    const newRoles = { ...roles };
    const used = new Set<string>();

    for (const role of rolesList) {
      let candidates = members.filter(
        (m) =>
          m.roles?.includes(role) &&
          !hasAvailabilityConflict(m) &&
          !hasScheduleConflict(m.id)
      );

      if (role !== "Supervisão") {
        candidates = candidates.filter((m) => !used.has(m.id));
      }

      if (!candidates.length) continue;

      const chosen =
        candidates[Math.floor(Math.random() * candidates.length)];

      newRoles[role] = chosen.id;
      if (role !== "Supervisão") used.add(chosen.id);

      const count = await countInMonth(chosen.id);
      setOverloadWarnings((p) => ({ ...p, [role]: count }));
    }

    setRoles(newRoles);
  }

  /* ===== VALIDATE ===== */

  function validate() {
    if (isSunday() && !turno) {
      alert("Selecione o turno do culto.");
      return false;
    }

    if (Object.values(roles).some((v) => !v)) {
      alert("Preencha todas as funções.");
      return false;
    }

    const report: string[] = [];

    for (const [role, memberId] of Object.entries(roles)) {
      const member = members.find((m) => m.id === memberId);
      if (!member) continue;

      if (hasAvailabilityConflict(member)) {
        report.push(`• ${member.name} indisponível (${role})`);
      }

      if (hasScheduleConflict(memberId)) {
        report.push(`• ${member.name} já escalado neste turno`);
      }
    }

    if (report.length > 0) {
      alert("Conflitos encontrados:\n\n" + report.join("\n"));
      return false;
    }

    return true;
  }

  /* ===== SAVE ===== */

  async function handleCreate() {
    if (!validate()) return;

    await addDoc(collection(db, "schedules"), {
      date,
      turno: isSunday() ? turno : null,
      roles,
      createdAt: new Date(),
    });

    alert("Escala criada com sucesso!");
    window.location.href = "/";
  }

  /* ===== UI ===== */

  return (
    <div style={{ maxWidth: 500, margin: "0 auto", padding: 20 }}>
      <h1>Criar Escala</h1>

      <input
        type="date"
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          setTurno("");
        }}
      />

      {isSunday() && (
        <select value={turno} onChange={(e) => setTurno(e.target.value as Turno)}>
          <option value="">Selecione o turno</option>
          <option value="manha">Manhã</option>
          <option value="noite">Noite</option>
        </select>
      )}

      {rolesList.map((role) => (
        <div key={role}>
          <strong>{role}</strong>
          <select
            value={roles[role]}
            onChange={(e) => handleSelectRole(role, e.target.value)}
          >
            <option value="">Selecione</option>
            {members
              .filter((m) => m.roles?.includes(role))
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
          </select>

          {overloadWarnings[role] > MAX_ESCALAS_MES && (
            <div style={{ color: "#facc15" }}>
              ⚠ {overloadWarnings[role]} escalas no mês
            </div>
          )}
        </div>
      ))}

      <button onClick={autoFill}>Preencher Automaticamente</button>
      <button onClick={handleCreate}>Criar Escala</button>
    </div>
  );
}
