"use client";

import { useEffect, useRef, useState } from "react";

const PULL_THRESHOLD = 80; // この距離(px)以上引っ張って離すと更新する
const MAX_PULL = 120; // 引っ張った表示の最大の高さ(px)

export default function PullToRefresh() {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef<number | null>(null);
  const pullDistanceRef = useRef(0);

  useEffect(() => {
    // ホーム画面から起動したアプリのときだけ有効にする（Safariには元々この機能がある）
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!isStandalone) return;

    const updatePull = (distance: number) => {
      pullDistanceRef.current = distance;
      setPullDistance(distance);
    };

    const handleTouchStart = (e: TouchEvent) => {
      // ページの一番上にいるときだけ、引っ張りを開始する
      startYRef.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null) return;
      const distance = e.touches[0].clientY - startYRef.current;
      updatePull(distance > 0 ? Math.min(distance, MAX_PULL) : 0);
    };

    const handleTouchEnd = () => {
      if (pullDistanceRef.current >= PULL_THRESHOLD) {
        setIsRefreshing(true);
        window.location.reload();
        return;
      }
      startYRef.current = null;
      updatePull(0);
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  // 引っ張っていないときは、何も表示しない
  if (pullDistance === 0 && !isRefreshing) return null;

  const message = isRefreshing
    ? "更新中…"
    : pullDistance >= PULL_THRESHOLD
    ? "離して更新"
    : "↓ 引っ張って更新";

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 flex items-end justify-center overflow-hidden bg-sky-100 pb-2 text-sm text-black pointer-events-none"
      style={{ height: isRefreshing ? PULL_THRESHOLD : pullDistance }}
    >
      {message}
    </div>
  );
}