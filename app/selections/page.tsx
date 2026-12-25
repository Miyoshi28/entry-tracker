import Link from "next/link";
import SelectionList from "../SelectionList";

export default function SelectionsPage() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">選考状況一覧</h1>
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap border text-sm rounded px-3 py-2 hover:bg-gray-100 hover:text-black"
        >
          ← 登録画面へ
        </Link>
      </div>

      <SelectionList />
    </div>
  );
}