import type { Entry } from "./entries";

const formatDeadline = (deadlineStr: string) => deadlineStr.replace("T", " ");

export default function UrgentBanner({ entries }: { entries: Entry[] }) {
  // 3日以内に締切が来る、未対応のエントリーを、締切が近い順に集める
  const urgentEntries = entries
    .filter((e) => {
      if (e.submitted) return false; // 提出済みは除く
      if (e.status === "不採用" || e.status === "内定") return false; // 結果が出ているものは除く
      const diffDays =
        (new Date(e.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 3; // 締切前〜3日以内
    })
    .sort(
      (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    );

  // 該当がなければ何も表示しない
  if (urgentEntries.length === 0) return null;

  return (
    <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3">
      <p className="font-semibold text-red-700">
        ⚠️ 3日以内の締切が{urgentEntries.length}件あります
      </p>
      <ul className="mt-1 text-sm text-red-700">
        {urgentEntries.map((e) => (
          <li key={e.id}>
            {e.company}（{e.deadlineType}: {formatDeadline(e.deadline)}）
          </li>
        ))}
      </ul>
    </div>
  );
}