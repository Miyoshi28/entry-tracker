"use client";

import PageHeader from "../PageHeader";
import SelectionList from "../SelectionList";
import { useEntries } from "../entries";

export default function SelectionsPage() {
  // 警告バナー用に、締切のデータを読み込む
  const { entries } = useEntries();

  return (
        <div className="w-full max-w-2xl mx-auto p-6">
      <PageHeader entries={entries} />
      <SelectionList />
    </div>
  );
}