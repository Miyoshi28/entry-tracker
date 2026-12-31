"use client";

import { useState } from "react";
import { useSelections, SELECTION_RESULT_OPTIONS } from "./entries";
import type { SelectionResult } from "./entries";

// 並び順（小さいほど上）：選考中 → 内定 → 落選
const SORT_ORDER: Record<SelectionResult, number> = {
  "選考中": 0,
  "内定": 1,
  "落選": 2,
};

// ステータスごとの色（内定：金色、選考中：水色、落選：灰色）
const BADGE_CLASS: Record<SelectionResult, string> = {
  "内定": "bg-yellow-400 text-black",
  "選考中": "bg-sky-300 text-black",
  "落選": "bg-gray-300 text-black",
};

const BORDER_CLASS: Record<SelectionResult, string> = {
  "内定": "border-yellow-400",
  "選考中": "border-sky-300",
  "落選": "border-gray-300",
};

export default function SelectionList() {
  const { selections, setSelections, isLoaded } = useSelections();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [result, setResult] = useState<SelectionResult>("選考中");

  const addSelection = () => {
    const name = company.trim();
    if (!name) return;
    setSelections([
      ...selections,
      { id: crypto.randomUUID(), company: name, result },
    ]);
    setCompany("");
    setResult("選考中");
    setIsFormOpen(false);
  };

  const changeResult = (id: string, newResult: SelectionResult) => {
    setSelections(
      selections.map((s) => (s.id === id ? { ...s, result: newResult } : s))
    );
  };

  const deleteSelection = (id: string) => {
    const target = selections.find((s) => s.id === id);
    const ok = window.confirm(
      `「${target?.company ?? "この企業"}」を選考状況から削除しますか？`
    );
    if (!ok) return;
    setSelections(selections.filter((s) => s.id !== id));
  };

  // 選考中 → 内定 → 落選の順に並べる（同じ状況の中では追加した順）
  const sorted = [...selections].sort(
    (a, b) => SORT_ORDER[a.result] - SORT_ORDER[b.result]
  );

    // 内定・落選の件数を数える（1桁のときは「01」のように2桁にそろえる）
  const offerCount = selections.filter((s) => s.result === "内定").length;
  const rejectedCount = selections.filter((s) => s.result === "落選").length;
  const formatCount = (count: number) => String(count).padStart(2, "0");

  return (
        <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          className="shrink-0 whitespace-nowrap bg-blue-600 text-white text-sm rounded px-3 py-2 hover:bg-blue-700"
          onClick={() => setIsFormOpen(!isFormOpen)}
        >
          選考状況追加
        </button>
                <p className="ml-auto rounded border-2 border-gray-700 px-3 py-1 text-sm font-semibold dark:border-gray-300">
          <span className="text-yellow-600 dark:text-yellow-400">
            内定：{formatCount(offerCount)}社
          </span>
          ｜
          <span className="text-gray-500 dark:text-gray-400">
            落選：{formatCount(rejectedCount)}社
          </span>
        </p>
      </div>

      {isFormOpen && (
        <div className="flex flex-col gap-3 p-4 border rounded-lg mb-4">
          <label className="flex flex-col gap-1 text-sm text-gray-600">
            企業名
            <input
              className="border rounded px-3 py-2 text-base text-black"
              placeholder="例：株式会社サンプル"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-gray-600">
            ステータス
            <select
              className="border rounded px-3 py-2 text-base text-black"
              value={result}
              onChange={(e) => setResult(e.target.value as SelectionResult)}
            >
              {SELECTION_RESULT_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2">
            <button
              className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700"
              onClick={addSelection}
            >
              追加
            </button>
            <button
              className="border rounded px-4 py-2 hover:bg-gray-100 hover:text-black"
              onClick={() => setIsFormOpen(false)}
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {sorted.map((s) => (
          <li
            key={s.id}
            className={`flex flex-wrap items-center justify-between gap-2 border-2 rounded-lg px-4 py-3 ${BORDER_CLASS[s.result]}`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-0.5 text-sm font-semibold ${BADGE_CLASS[s.result]}`}
              >
                {s.result}
              </span>
              <span className="font-semibold">{s.company}</span>
            </div>

            <div className="flex items-center gap-3">
              <select
                className="border rounded px-2 py-1 text-sm text-black"
                value={s.result}
                onChange={(e) =>
                  changeResult(s.id, e.target.value as SelectionResult)
                }
              >
                {SELECTION_RESULT_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                className="text-sm text-red-500 hover:text-red-700"
                onClick={() => deleteSelection(s.id)}
              >
                削除
              </button>
            </div>
          </li>
        ))}
      </ul>

      {isLoaded && sorted.length === 0 && (
        <p className="text-gray-400 text-center mt-6">
          まだ登録がありません
        </p>
      )}
    </div>
  );
}