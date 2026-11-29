import type { Visual } from "../lib/division";
import { Cookie, Tray } from "./Art";

export function CookieStory({ visual, grouped }: { visual: Visual; grouped?: boolean }) {
  const pups = Math.min(visual.puppies, 6);
  return (
    <div className="story" data-scene={visual.scene}>
      <div className="story-items">
        {visual.scene === "trays" &&
          Array.from({ length: Math.min(visual.trays, 8) }, (_, i) => <Tray key={i} />)}
        {visual.scene !== "trays" && visual.scene !== "jar" && (
          <div className={`dot-grid ${grouped ? "grouped" : ""}`} style={{ ["--group" as string]: String(Math.max(visual.puppies, 1)) }}>
            {Array.from({ length: visual.loose }, (_, i) => (
              <span key={i} className="dot-cookie">
                <Cookie tiny />
              </span>
            ))}
          </div>
        )}
        {visual.scene === "jar" && (
          <div className="jar">
            {Array.from({ length: visual.loose }, (_, i) => (
              <Cookie key={i} tiny />
            ))}
          </div>
        )}
        {visual.count > visual.loose && visual.scene !== "trays" && <span className="more">…{visual.count}</span>}
      </div>
      <div className="story-pups" aria-hidden>
        {Array.from({ length: pups }, (_, i) => (
          <span key={i} className="mini-pup" />
        ))}
      </div>
      <p>{visual.caption}</p>
    </div>
  );
}
