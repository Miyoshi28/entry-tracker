"use client";

import { useState } from "react";
import Link from "next/link";
import UrgentBanner from "./UrgentBanner";
import {
  useEntries,
  STATUS_OPTIONS,
  STATUSES_WITH_PROGRESS,
  PROGRESS_OPTIONS,
  DEADLINE_TYPE_OPTIONS,
} from "./entries";
import type { Entry, Status, Progress, DeadlineType } from "./entries";


export default function Home() {
  const { entries, setEntries } = useEntries();

  const [company, setCompany] = useState("");
  const [deadlineType, setDeadlineType] = useState<DeadlineType>("エントリー締め切り");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineTime, setDeadlineTime] = useState("23:59");
  const [status, setStatus] = useState<Status>("エントリー前");
  const [progress, setProgress] = useState<Progress | "">("");
  const [message, setMessage] = useState("");

  const addEntry = () => {
    if (!company || !deadlineDate) return;
    const time = deadlineTime || "23:59";
    const newEntry: Entry = {
      id: crypto.randomUUID(),
      company,
      deadlineType,
      deadline: `${deadlineDate}T${time}`,
      status,
      progress: STATUSES_WITH_PROGRESS.includes(status)
        ? (progress || "審査中")
        : undefined,
      submitted: false,
    };
    setEntries([...entries, newEntry]);
    setMessage(`「${company}」を追加しました`);
    setCompany("");
    setDeadlineType("エントリー締め切り");
    setDeadlineDate("");
    setDeadlineTime("23:59");
    setStatus("エントリー前");
    setProgress("");
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">就活エントリー管理</h1>
        <Link
          href="/deadlines"
          className="shrink-0 whitespace-nowrap bg-blue-600 text-white text-sm rounded px-3 py-2 hover:bg-blue-700"
        >
          締め切りを確認
        </Link>
      </div>

      <UrgentBanner entries={entries} />

      <div className="flex flex-col gap-3 p-4 border rounded-lg">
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
          締切の種類
          <select
            className="border rounded px-3 py-2 text-base text-black"
            value={deadlineType}
            onChange={(e) => setDeadlineType(e.target.value as DeadlineType)}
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
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-gray-600 flex-1">
            締切時刻（未入力なら23:59）
            <input
              className="border rounded px-3 py-2 text-base text-black"
              type="time"
              value={deadlineTime}
              onChange={(e) => setDeadlineTime(e.target.value)}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm text-gray-600">
          選考状況
          <select
            className="border rounded px-3 py-2 text-base text-black"
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        {STATUSES_WITH_PROGRESS.includes(status) && (
          <label className="flex flex-col gap-1 text-sm text-gray-600">
            進捗
            <select
              className="border rounded px-3 py-2 text-base text-black"
              value={progress}
              onChange={(e) => setProgress(e.target.value as Progress)}
            >
              {PROGRESS_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700"
          onClick={addEntry}
        >
          追加
        </button>

        {message && <p className="text-sm text-green-600">{message}</p>}
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/selections"
          className="inline-block bg-blue-600 text-white text-sm rounded px-4 py-2 hover:bg-blue-700"
        >
          選考状況を確認
        </Link>
      </div>
    </div>
  );
}