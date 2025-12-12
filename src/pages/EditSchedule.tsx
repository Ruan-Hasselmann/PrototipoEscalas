import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../services/firebase";
import { doc, getDoc, updateDoc, collection, getDocs } from "firebase/firestore";

type Turno = "manha" | "noite";

export default function EditSchedule() {
  const { id } = useParams();
  const nav = useNavigate();

  const [date, setDate] = useState("");
  const [turno, setTurno] = useState<Turno | "">("");
  const [members, setMembers] = useState<any[]>([]);
  const [roles, setRoles] = useState<Record<string, string>>({});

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

  useEffect(() => {
    async function load() {
      const uSnap = await getDocs(collection(db, "users"));
      setMembers(uSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      if (!id) return;
      const ref = doc(db, "schedules", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();
        setDate(data.date);
        setTurno(data.turno || "");
        setRoles(data.roles);
      }
    }
    load();
  }, [id]);

  function handleSelect(role: string, memberId: string) {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    if (hasAvailabilityConflict(member)) {
      alert("Membro indisponível neste turno.");
      return;
    }

    setRoles((p) => ({ ...p, [role]: memberId }));
  }

  async function save() {
    await updateDoc(doc(db, "schedules", id!), {
      date,
      turno: isSunday() ? turno : null,
      roles,
      updatedAt: new Date(),
    });

    alert("Escala atualizada!");
    nav("/leader/schedules");
  }

  return (
    <div style={{ maxWidth: 500, margin: "0 auto", padding: 20 }}>
      <h1>Editar Escala</h1>

      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

      {isSunday() && (
        <select value={turno} onChange={(e) => setTurno(e.target.value as Turno)}>
          <option value="">Selecione</option>
          <option value="manha">Manhã</option>
          <option value="noite">Noite</option>
        </select>
      )}

      {rolesList.map((role) => (
        <div key={role}>
          <strong>{role}</strong>
          <select
            value={roles[role] || ""}
            onChange={(e) => handleSelect(role, e.target.value)}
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
        </div>
      ))}

      <button onClick={save}>Salvar Escala</button>
    </div>
  );
}
