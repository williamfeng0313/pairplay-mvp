"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import MicrosoftClarity from "@/components/MicrosoftClarity";

// Public measurement IDs, never credentials. CI can override either ID.
const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-QBQWKFZ73M";
const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "ybjpdr11tw";
const key = "twolumi.analytics.v1";
const pages = new Set([
  "/", "/games", "/about", "/privacy", "/terms", "/long-distance-couple-games",
  "/games-for-married-couples", "/games-for-new-couples", "/date-night-games",
  "/long-distance-date-ideas", "/questions-for-long-distance-couples",
]);

function eligible(url: URL) {
  return process.env.NODE_ENV === "production" &&
    url.protocol === "https:" &&
    (url.hostname === "twolumi.com" || url.hostname === "www.twolumi.com") &&
    pages.has(url.pathname) && !url.hash && !url.search;
}

export default function ProductionAnalytics() {
  const [choice, setChoice] = useState<"off" | "ask" | "yes" | "no">("off");
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!eligible(new URL(location.href))) return;
    if (document.referrer) {
      const source = new URL(document.referrer);
      if (source.origin === location.origin && !eligible(source)) return;
    }
    try {
      const saved = localStorage.getItem(key);
      setChoice(saved === "yes" || saved === "no" ? saved : "ask");
    } catch { return; }

    // Third-party scripts survive Next.js soft navigation. Use a fresh
    // document at the boundary so they never follow users into a room.
    function navigate(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const to = new URL(link.href);
      if (to.origin === location.origin && !eligible(to)) {
        event.stopPropagation(); // keep the browser's native anchor behavior
      }
    }
    document.addEventListener("click", navigate, true);
    return () => document.removeEventListener("click", navigate, true);
  }, []);

  function choose(next: "yes" | "no") {
    try { localStorage.setItem(key, next); } catch { /* session only */ }
    if (choice === "yes" && next === "no") {
      const analytics = window as Window & { clarity?: (event: string, options: object) => void };
      analytics.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      location.reload();
      return;
    }
    setChoice(next);
    setEditing(false);
  }

  if (choice === "off") return null;
  return (
    <>
      {choice === "yes" && /^G-[A-Z0-9]+$/.test(gaId) && <GoogleAnalytics gaId={gaId} />}
      {choice === "yes" && /^[a-z0-9]+$/i.test(clarityId) && <MicrosoftClarity projectId={clarityId} />}
      {choice === "ask" || editing ? (
        <aside aria-label="Optional analytics" style={{
          position:"fixed", bottom:12, left:12, right:12, zIndex:1000, margin:"auto",
          maxWidth:560, background:"white", color:"#352d41", borderRadius:16,
          boxShadow:"0 4px 28px #36224530", padding:16, fontSize:14, lineHeight:1.5
        }}>
          Allow Google Analytics and Microsoft Clarity cookies and masked session
          recordings on public pages? You can play either way. <a href="/privacy" style={{textDecoration:"underline"}}>Privacy</a>
          <div style={{display:"flex", gap:12, marginTop:10}}>
            {(["no","yes"] as const).map(value => (
              <button key={value} type="button" onClick={() => choose(value)}
                style={{flex:1, cursor:"pointer", borderRadius:10, padding:10, color:"white", background:"#60417e"}}>
                {value === "yes" ? "Allow" : "Decline"}
              </button>
            ))}
          </div>
        </aside>
      ) : (
        <div style={{textAlign:"center", padding:12}}>
          <button type="button" style={{cursor:"pointer", textDecoration:"underline"}} onClick={() => setEditing(true)}>Analytics settings</button>
        </div>
      )}
    </>
  );
}
