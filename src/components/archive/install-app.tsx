// 「📲 앱 설치」 버튼 — 안드로이드·PC 크롬은 바로 설치 창, 아이폰은 '홈 화면에 추가' 안내, 앱 안 브라우저는 바깥 브라우저 안내
import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inAppBrowser, openExternalBrowser } from "@/archive-api";

type Prompt = { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const w = () => window as unknown as { __hi5Install?: Prompt | null };
const standalone = () => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const HIDE = "hi5-install-hide";

export function InstallApp() {
  const [ready, setReady] = useState(() => Boolean(w().__hi5Install));
  const [guide, setGuide] = useState<null | "ios" | "inapp" | "other">(null);
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(HIDE) === "1"; } catch { return false; } });
  useEffect(() => {
    const on = () => setReady(Boolean(w().__hi5Install));
    window.addEventListener("hi5-install-ready", on);
    return () => window.removeEventListener("hi5-install-ready", on);
  }, []);
  if (standalone()) return null;
  const app = inAppBrowser();
  const mobile = /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || isIOS();
  // PC에서 설치 신호가 없으면(사파리·파이어폭스 등) 버튼을 숨긴다
  if (!ready && !mobile && !app) return null;
  if (hidden && !ready) return null;

  const click = async () => {
    const p = w().__hi5Install;
    if (p) { await p.prompt(); const r = await p.userChoice.catch(() => null); if (r?.outcome === "accepted") { w().__hi5Install = null; setReady(false); } return; }
    if (app) return setGuide("inapp");
    if (isIOS()) return setGuide("ios");
    setGuide("other");
  };
  const close = (forever = false) => { setGuide(null); if (forever) { try { localStorage.setItem(HIDE, "1"); } catch { /* 무시 */ } setHidden(true); } };

  return (
    <>
      <Button size="sm" variant="outline" className="h-8 gap-1.5 rounded-xl px-2.5 text-xs" onClick={click} aria-label="앱으로 설치"><Download className="size-3.5" /><span className="hidden min-[380px]:inline">앱 설치</span></Button>
      {guide && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center" onClick={() => close()}>
          <div className="w-full max-w-sm rounded-2xl bg-background p-5 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="앱 설치 안내">
            <div className="flex items-start justify-between"><div className="flex items-center gap-3"><img src="./icon-192.png" alt="" className="size-11 rounded-xl" /><div><p className="font-bold">Hi5 아카이브 앱 설치</p><p className="text-xs text-muted-foreground">홈 화면에서 앱처럼 바로 열려요</p></div></div><button type="button" onClick={() => close()} aria-label="닫기" className="rounded-full p-1 text-muted-foreground hover:bg-muted"><X className="size-5" /></button></div>
            {guide === "ios" && <ol className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-3 rounded-xl bg-muted/60 p-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span><span>사파리 아래쪽(또는 위쪽)의 <b>공유 버튼</b> <Share className="inline size-4 align-[-3px] text-blue-500" /> 을 눌러요</span></li>
              <li className="flex items-center gap-3 rounded-xl bg-muted/60 p-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span><span>목록을 내려서 <b>홈 화면에 추가</b> <SquarePlus className="inline size-4 align-[-3px]" /> 를 눌러요</span></li>
              <li className="flex items-center gap-3 rounded-xl bg-muted/60 p-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span><span>오른쪽 위 <b>추가</b>를 누르면 끝! 홈 화면의 아이콘으로 열면 돼요</span></li>
              <li className="text-xs text-muted-foreground">※ 크롬·네이버 앱이 아니라 <b>사파리</b>에서 해야 해요.</li>
            </ol>}
            {guide === "inapp" && <div className="mt-4 space-y-3 text-sm"><p><b>{app}</b> 안에서는 설치가 안 돼요. {isIOS() ? "사파리" : "크롬"}로 열어서 설치해 주세요.</p>{!isIOS() || /KAKAOTALK/i.test(navigator.userAgent) ? <Button className="w-full rounded-xl" onClick={() => openExternalBrowser()}>{isIOS() ? "사파리" : "크롬"}로 열기</Button> : <p className="rounded-xl bg-muted/60 p-3 text-xs">오른쪽 아래(또는 위) <b>⋯ 메뉴 → 다른 브라우저로 열기</b>를 눌러 주세요.</p>}</div>}
            {guide === "other" && <div className="mt-4 space-y-2 text-sm"><p>브라우저 메뉴 <b>⋮</b> 에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러 주세요.</p><p className="text-xs text-muted-foreground">삼성 인터넷은 메뉴 ≡ → 「현재 페이지 추가」 → 「홈 화면」이에요.</p></div>}
            <button type="button" className="mt-4 w-full text-center text-xs text-muted-foreground underline" onClick={() => close(true)}>이미 설치했어요 · 버튼 숨기기</button>
          </div>
        </div>
      )}
    </>
  );
}
