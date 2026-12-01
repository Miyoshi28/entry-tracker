const pad = (n: number) => String(n).padStart(2, "0");

// 壁時計の時刻をそのままカレンダー形式（例: 20261015T235900）にする
const toIcsLocal = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
  `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;

// カレンダー形式で特別な意味を持つ文字をエスケープ
const escapeText = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const company = searchParams.get("company") ?? "";
  const type = searchParams.get("type") ?? "";
  const deadline = searchParams.get("deadline") ?? "";
  const id = searchParams.get("id") ?? crypto.randomUUID();

  // "2026-10-15T23:59" の形かチェック
  const m = deadline.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!company || !m) {
    return new Response("invalid parameters", { status: 400 });
  }
  const [, y, mo, da, hh, mi] = m.map(Number);

  const start = new Date(Date.UTC(y, mo - 1, da, hh, mi));
  const end = new Date(start.getTime() + 30 * 60 * 1000); // 開始の30分後
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const summary = `${company} ${type}`;

  const alarm = (trigger: string) => [
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(summary)}`,
    `TRIGGER:${trigger}`,
    "END:VALARM",
  ];

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//entry-tracker//JP",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${id}@entry-tracker`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${toIcsLocal(start)}`,
    `DTEND:${toIcsLocal(end)}`,
    `SUMMARY:${escapeText(summary)}`,
    ...alarm("-P3D"), // 3日前
    ...alarm("-P1D"), // 前日
    ...alarm("-PT1H"), // 1時間前
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="entry.ics"',
    },
  });
}