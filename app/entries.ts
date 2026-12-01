"use client";

import { useState, useEffect } from "react";

export type Status =
  | "エントリー前"
  | "エントリー済み"
  | "書類選考中"
  | "一次面接"
  | "二次面接"
  | "最終面接"
  | "内定"
  | "不採用";

export type Progress = "審査中" | "通過";

export type DeadlineType =
  | "エントリーシート締め切り"
  | "1次面接日"
  | "2次面接日"
  | "最終面接日";

export type Entry = {
  id: string;
  company: string;
  deadlineType: DeadlineType;
  deadline: string; // "YYYY-MM-DDTHH:mm" 形式
  status: Status;
  progress?: Progress;
  submitted: boolean;
};

export const STATUS_OPTIONS: Status[] = [
  "エントリー前",
  "エントリー済み",
  "書類選考中",
  "一次面接",
  "二次面接",
  "最終面接",
  "内定",
  "不採用",
];

export const STATUSES_WITH_PROGRESS: Status[] = [
  "エントリー済み",
  "書類選考中",
  "一次面接",
  "二次面接",
  "最終面接",
];

export const PROGRESS_OPTIONS: Progress[] = ["審査中", "通過"];

export const DEADLINE_TYPE_OPTIONS: DeadlineType[] = [
  "エントリーシート締め切り",
  "1次面接日",
  "2次面接日",
  "最終面接日",
];

// entriesとlocalStorageを同期する共通の仕組み（カスタムフック）
export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 起動時にlocalStorageから読み込む
  useEffect(() => {
    const saved = localStorage.getItem("entries");
    if (saved) {
      setEntries(JSON.parse(saved));
    }
    setIsLoaded(true);
  }, []);

  // 読み込みが終わってから、変更のたびに保存する
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("entries", JSON.stringify(entries));
  }, [entries, isLoaded]);

  return { entries, setEntries, isLoaded };
}