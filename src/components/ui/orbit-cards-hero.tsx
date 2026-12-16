"use client";

import { useLayoutEffect, useRef } from "react";

// Fonts: Inter (400-600) and Newsreader (opsz 6..72; roman 500, italic 400) load from Google Fonts in index.html.

// The design is a fixed 1440x981 stage; it is scaled to the section's width.
const CSS = `
:where(.oh *){box-sizing:border-box;margin:0;padding:0}
.oh{position:relative;width:100%;height:calc(981px * var(--oh-s,1));overflow:hidden;background:#fbfaf7}
.oh .oh-stage{position:absolute;left:0;top:0;width:1440px;height:981px;transform:scale(var(--oh-s,1));transform-origin:0 0;font-family:Inter,system-ui,sans-serif;color:#111;-webkit-font-smoothing:antialiased;line-height:normal;letter-spacing:normal;text-align:left;font-weight:400}
.oh a{color:inherit;text-decoration:none}
.oh .abs{position:absolute}

/* nav */
.oh .logo{left:84px;top:30px;font-size:22px;font-weight:600;letter-spacing:-.035em;line-height:28px}
.oh .logo sup{font-size:10px;font-weight:500;vertical-align:top;position:relative;top:-1px;margin-left:1px;line-height:inherit}
`;

export interface OrbitHeroProps {
  brand?: string;
  className?: string;
}

export function OrbitHero({
  brand = "Priyanshu Kumar",
  className,
}: OrbitHeroProps) {
  const root = useRef<HTMLElement>(null);

  // Scale the 1440px stage to the section's width.
  useLayoutEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--oh-s", String(e.contentRect.width / 1440)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section ref={root} className={"oh" + (className ? " " + className : "")}>
      <style>{CSS}</style>
      <div className="oh-stage">
        <a className="abs logo in-nav">{brand}<sup>°</sup></a>
      </div>
    </section>
  );
}

export default OrbitHero;
