"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const PULL_THRESHOLD = 80; // この距離(px)以上引っ張って離すと更新する
const MAX_PULL = 120; // 引っ張れる最大の距離(px)
const REFRESH_HOLD_DISTANCE = 60; // 更新中に、中身を下げたままにする距離(px)
const SPINNER_SIZE = 40; // 白い丸の大きさ(px)
const REFRESH_DELAY_MS = 800; // 回転を見せてから再読み込みするまでの時間(ミリ秒)

export default function PullToRefresh({ children }: { children: ReactNode }) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef<number | null>(null);
  const pullDistanceRef = useRef(0);
  const isRefreshingRef = useRef(false);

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
      if (isRefreshingRef.current) return;
      // ページの一番上にいるときだけ、引っ張りを開始する
      const canStart = window.scrollY <= 0;
      startYRef.current = canStart ? e.touches[0].clientY : null;
      setIsPulling(canStart);
    };

    const handleTouchMove = (e: TouchEvent) => {
      // 更新中は、画面を動かさない
      if (isRefreshingRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (startYRef.current === null) return;

      const distance = e.touches[0].clientY - startYRef.current;
      if (distance > 0) {
        // 標準のバウンド動作を止めて、こちらの動きだけにする
        if (e.cancelable) e.preventDefault();
        updatePull(Math.min(distance, MAX_PULL));
      } else {
        updatePull(0);
      }
    };

    const handleTouchEnd = () => {
      if (isRefreshingRef.current) return;
      setIsPulling(false);
      startYRef.current = null;

      if (pullDistanceRef.current >= PULL_THRESHOLD) {
        // 中身を下げたまま回転を見せて、少し待ってから再読み込みする
        isRefreshingRef.current = true;
        setIsRefreshing(true);
        window.setTimeout(() => window.location.reload(), REFRESH_DELAY_MS);
        return;
      }
      updatePull(0);
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    // preventDefaultを使うため、passive: false にする
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  // 画面の中身を下げる距離（更新中は、決まった位置で止める）
  const displayDistance = isRefreshing ? REFRESH_HOLD_DISTANCE : pullDistance;
  const progress = isRefreshing ? 1 : Math.min(pullDistance / PULL_THRESHOLD, 1);
  // 指で引っ張っている間は動きを遅らせず、離したときだけなめらかに動かす
  const transition = isPulling ? "none" : "transform 0.2s, opacity 0.2s";

  return (
    <>
      {/* 回転するアイコン（画面の上に固定。中身が下がると、その隙間に見える） */}
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
        <div
          className="flex items-center justify-center rounded-full bg-white shadow-lg"
          style={{
            width: SPINNER_SIZE,
            height: SPINNER_SIZE,
            transform: `translateY(${displayDistance - SPINNER_SIZE}px)`,
            opacity: progress,
            transition,
          }}
        >
          <svg
            className={isRefreshing ? "animate-spin" : ""}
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

      {/* ページの中身（引っ張った分だけ下にずれる） */}
      <div
        className="flex-1"
        style={{
          transform:
            displayDistance > 0 ? `translateY(${displayDistance}px)` : undefined,
          transition: isPulling ? "none" : "transform 0.2s",
        }}
      >
        {children}
      </div>
    </>
  );
}