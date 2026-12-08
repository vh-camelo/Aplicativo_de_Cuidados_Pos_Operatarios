import { useEffect, useRef, type TouchEvent } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { BottomNavbar, tabs } from "./BottomNavbar";

const excluded = 'input, textarea, select, button, a, label, [contenteditable], [role="slider"], [data-slot="slider"], [role="dialog"], [aria-modal="true"], [data-no-swipe], video, audio';

export function SwipeLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  useEffect(() => { start.current = null; window.scrollTo(0, 0); }, [pathname]);

  function onStart(e: TouchEvent<HTMLDivElement>) {
    start.current = null;
    if (e.touches.length !== 1 || !(e.target instanceof Element) || e.target.closest(excluded) || document.querySelector('[role="dialog"], [aria-modal="true"]')) return;
    const t = e.touches[0];
    if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
    start.current = { x: t.clientX, y: t.clientY, id: t.identifier };
  }
  function onMove(e: TouchEvent<HTMLDivElement>) {
    if (!start.current) return;
    if (e.touches.length !== 1) { start.current = null; return; }
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - start.current.x);
    const dy = Math.abs(t.clientY - start.current.y);
    if (dy > 18 && dy >= dx) start.current = null;
  }
  function onEnd(e: TouchEvent<HTMLDivElement>) {
    const origin = start.current;
    start.current = null;
    if (!origin || e.touches.length) return;
    const t = Array.from(e.changedTouches).find(t => t.identifier === origin.id);
    if (!t) return;
    const dx = t.clientX - origin.x;
    const dy = t.clientY - origin.y;
    if (Math.abs(dx) < 75 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const index = tabs.findIndex(tab => tab.path === pathname);
    const next = index + (dx < 0 ? 1 : -1);
    if (index >= 0 && next >= 0 && next < tabs.length) navigate(tabs[next].path);
  }
  return (
    <>
      <div className="min-h-screen" style={{ paddingBottom: "calc(88px + env(safe-area-inset-bottom, 0px))", touchAction: "pan-y pinch-zoom" }} onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd} onTouchCancel={() => { start.current = null; }}>
        <Outlet />
      </div>
      <BottomNavbar />
    </>
  );
}
