"use client";

import { useEffect, useRef, useState } from "react";

const PULL_THRESHOLD = 80; // この距離(px)以上引っ張って離すと更新する
const MAX_PULL = 120; // 引っ張れる最大の距離(px)
const SPINNER_SIZE = 40; // 白い丸の大きさ(px)
const REFRESH_DELAY_MS = 600; // 回転を見せてから再読み込みするまでの時間(ミリ秒)

export default function PullToRefresh() {
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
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
      const canStart = window.scrollY <= 0;
      startYRef.current = canStart ? e.touches[0].clientY : null;
      setIsPulling(canStart);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null) return;
      const distance = e.touches[0].clientY - startYRef.current;
      updatePull(distance > 0 ? Math.min(distance, MAX_PULL) : 0);
    };

    const handleTouchEnd = () => {
      setIsPulling(false);
      startYRef.current = null;

      if (pullDistanceRef.current >= PULL_THRESHOLD) {
        // 回転する表示を少し見せてから、ページを再読み込みする
        setIsRefreshing(true);
        window.setTimeout(() => window.location.reload(), REFRESH_DELAY_MS);
        return;
      }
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

  // 更新中は、決まった位置に止めて回し続ける
  const displayDistance = isRefreshing ? PULL_THRESHOLD : pullDistance;
  const progress = Math.min(displayDistance / PULL_THRESHOLD, 1);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <div
        className="flex items-center justify-center rounded-full bg-white shadow-lg"
        style={{
          width: SPINNER_SIZE,
          height: SPINNER_SIZE,
          // 引っ張った距離に合わせて、上から降りてくる
          transform: `translateY(${displayDistance - SPINNER_SIZE}px)`,
          opacity: progress,
          // 指で引っ張っている間は動きを遅らせず、離したときだけなめらかに戻す
          transition: isPulling ? "none" : "transform 0.2s, opacity 0.2s",
        }}
      >
        <svg
          className={isRefreshing ? "animate-spin" : ""}
          // 引っ張っている間は、距離に合わせてアイコンが回る
          style={
            isRefreshing
              ? undefined
              : { transform: `rotate(${pullDistance * 4}deg)` }
          }
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="#2563eb"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="42 100"
          />
        </svg>
      </div>
    </div>
  );
}