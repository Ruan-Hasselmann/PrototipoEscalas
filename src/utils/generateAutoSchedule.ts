export function generateAutoSchedule(
  members: any[],
  roles: string[]
): Record<string, string> {
  const pool = members.map((m: any) => ({
    ...m,
    timesServed: m.timesServed ?? 0,
  }));

  const result: Record<string, string> = {};

  roles.forEach((role) => {
    const sorted = pool.sort((a, b) => a.timesServed - b.timesServed);
    const selected = sorted[0];

    result[role] = selected.id;
    selected.timesServed++;
  });

  return result;
}
