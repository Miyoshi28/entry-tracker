"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useEntries,
  STATUS_OPTIONS,
  STATUSES_WITH_PROGRESS,
  PROGRESS_OPTIONS,
  DEADLINE_TYPE_OPTIONS,
} from "../entries";
import type { Entry, Status, Progress, DeadlineType } from "../entries";

export default function DeadlinesPage() {
  const { entries, setEntries, isLoaded } = useEntries();

  // 編集中のエントリーIDと、編集フォーム用の状態
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCompany, setEditCompany] = useState("");
  const [editDeadlineType, setEditDeadlineType] = useState<DeadlineType>("エントリーシート締め切り");
  const [editDeadlineDate, setEditDeadlineDate] = useState("");
  const [editDeadlineTime, setEditDeadlineTime] = useState("23:59");
  const [editStatus, setEditStatus] = useState<Status>("エントリー前");
  const [editProgress, setEditProgress] = useState<Progress | "">("");

  const deleteEntry = (id: string) => {
    const target = entries.find((e) => e.id === id);
    const ok = window.confirm(
      `「${target?.company ?? "このエントリー"}」を本当に削除しますか？`
    );
    if (!ok) return;
    setEntries(entries.filter((e) => e.id !== id));
  };

  const markSubmitted = (id: string) => {
    const target = entries.find((e) => e.id === id);
    const ok = window.confirm(
      `「${target?.company ?? "このエントリー"}」を提出済みにしますか？`
    );
    if (!ok) return;
    setEntries(
      entries.map((e) => (e.id === id ? { ...e, submitted: true } : e))
    );
  };

  const startEdit = (entry: Entry) => {
    setEditingId(entry.id);
    setEditCompany(entry.company);
    setEditDeadlineType(entry.deadlineType);
    const [datePart, timePart] = entry.deadline.split("T");
    setEditDeadlineDate(datePart);
    setEditDeadlineTime(timePart || "23:59");
    setEditStatus(entry.status);
    setEditProgress(entry.progress ?? "");
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = () => {
    if (!editCompany || !editDeadlineDate) return;
    const time = editDeadlineTime || "23:59";
    setEntries(
      entries.map((e) =>
        e.id === editingId
          ? {
              ...e,
              company: editCompany,
              deadlineType: editDeadlineType,
              deadline: `${editDeadlineDate}T${time}`,
              status: editStatus,
              progress: STATUSES_WITH_PROGRESS.includes(editStatus)
                ? (editProgress || "審査中")
                : undefined,
            }
          : e
      )
    );
    setEditingId(null);
  };

  // 未提出を上、提出済みを下。同じグループ内では締切が近い順
  const sorted = [...entries].sort((a, b) => {
    const aSubmitted = a.submitted ? 1 : 0;
    const bSubmitted = b.submitted ? 1 : 0;
    if (aSubmitted !== bSubmitted) return aSubmitted - bSubmitted;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  // 3日以内に締切が来る、未対応のエントリー
  const urgentEntries = sorted.filter((e) => {
    if (e.submitted) return false;
    if (e.status === "不採用" || e.status === "内定") return false;
    const diffDays =
      (new Date(e.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 3;
  });

  const getDeadlineTextClass = (entry: Entry) => {
    if (entry.deadlineType === "エントリーシート締め切り" && entry.submitted) {
      return "text-green-600 font-semibold";
    }

    const now = new Date();
    const deadlineDateTime = new Date(entry.deadline);
    const diffDays =
      (deadlineDateTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays < 0) {
      return "text-gray-400 line-through";
    } else if (diffDays <= 3) {
      return "text-red-600 font-semibold";
    } else if (diffDays <= 7) {
      return "text-yellow-600 font-semibold";
    } else {
      return "text-gray-500";
    }
  };

  const formatDeadline = (deadlineStr: string) => deadlineStr.replace("T", " ");

  const formatStatus = (entry: Entry) =>
    entry.progress ? `${entry.status} ${entry.progress}` : entry.status;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
      <div className="flex flex-wrap items-center gap-3 mb-6"></div>
        <h1 className="text-xl sm:text-2xl font-bold">締め切り一覧</h1>
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap border text-sm rounded px-3 py-2 hover:bg-gray-100"
        >
          ← 登録画面へ
        </Link>
      </div>

      {urgentEntries.length > 0 && (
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
      )}

      <ul className="flex flex-col gap-2">
        {sorted.map((entry) =>
          editingId === entry.id ? (
            // 編集モード
            <li
              key={entry.id}
              className="flex flex-col gap-3 border-2 border-blue-300 rounded-lg px-4 py-3 bg-blue-50"
            >
              <label className="flex flex-col gap-1 text-sm text-gray-600">
                企業名
                <input
                  className="border rounded px-3 py-2 text-base text-black"
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                />
              </label>

              <label className="flex flex-col gap-1 text-sm text-gray-600">
                締切の種類
                <select
                  className="border rounded px-3 py-2 text-base text-black"
                  value={editDeadlineType}
                  onChange={(e) =>
                    setEditDeadlineType(e.target.value as DeadlineType)
                  }
                >
                  {DEADLINE_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex gap-3">
                <label className="flex flex-col gap-1 text-sm text-gray-600 flex-1">
                  締切日
                  <input
                    className="border rounded px-3 py-2 text-base text-black"
                    type="date"
                    value={editDeadlineDate}
                    onChange={(e) => setEditDeadlineDate(e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-600 flex-1">
                  締切時刻
                  <input
                    className="border rounded px-3 py-2 text-base text-black"
                    type="time"
                    value={editDeadlineTime}
                    onChange={(e) => setEditDeadlineTime(e.target.value)}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 text-sm text-gray-600">
                選考状況
                <select
                  className="border rounded px-3 py-2 text-base text-black"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as Status)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              {STATUSES_WITH_PROGRESS.includes(editStatus) && (
                <label className="flex flex-col gap-1 text-sm text-gray-600">
                  進捗
                  <select
                    className="border rounded px-3 py-2 text-base text-black"
                    value={editProgress}
                    onChange={(e) =>
                      setEditProgress(e.target.value as Progress)
                    }
                  >
                    {PROGRESS_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex gap-2">
                <button
                  className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700"
                  onClick={saveEdit}
                >
                  保存
                </button>
                <button
                  className="border rounded px-4 py-2 hover:bg-gray-100"
                  onClick={cancelEdit}
                >
                  キャンセル
                </button>
              </div>
            </li>
          ) : (
            // 通常表示モード
            <li
              key={entry.id}
              className="flex justify-between items-center border rounded-lg px-4 py-3"
            >
              <div>
                <p className="font-semibold flex items-center gap-2">
                  <span
                    className="cursor-pointer hover:underline"
                    onClick={() => startEdit(entry)}
                    title="クリックして編集"
                  >
                    {entry.company}
                  </span>
                  {entry.deadlineType === "エントリーシート締め切り" && (
                    <>
                      <span className="text-sm font-normal text-gray-500">
                        {entry.submitted ? "○" : "未"}
                      </span>
                      {!entry.submitted && (
                        <button
                          className="text-xs font-normal bg-gray-600 text-white rounded px-2 py-1 hover:bg-gray-700"
                          onClick={() => markSubmitted(entry.id)}
                        >
                          提出
                        </button>
                      )}
                    </>
                  )}
                </p>
                <p className="text-sm">
                  <span className="text-gray-500">{entry.deadlineType}: </span>
                  <span className={getDeadlineTextClass(entry)}>
                    {formatDeadline(entry.deadline)}
                  </span>
                  <span className="text-gray-500">
                    　|　選考状況: {formatStatus(entry)}
                  </span>
                </p>
              </div>
              <button
                className="text-red-500 hover:text-red-700"
                onClick={() => deleteEntry(entry.id)}
              >
                削除
              </button>
            </li>
          )
        )}
      </ul>

      {isLoaded && sorted.length === 0 && (
        <p className="text-gray-400 text-center mt-10">
          まだ登録がありません。登録画面から追加してください。
        </p>
      )}
    </div>
  );
}