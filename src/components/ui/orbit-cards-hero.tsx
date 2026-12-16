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
.oh .menu{left:520px;top:26px;width:397px;height:38px;border-radius:19px;background:#fbfaf7;box-shadow:inset 0 0 0 1px #ebe9e4,0 1px 2px rgba(0,0,0,.03);display:flex;align-items:center;padding:0 4px}
.oh .menu a{height:30px;padding:0;border-radius:15px;display:grid;place-items:center;font-size:13.4px;font-weight:500;color:#1b1b1b;letter-spacing:-.01em;transition:background .25s}
.oh .menu a:hover{background:#f1efea}
.oh .menu a:nth-child(1){width:82px}.oh .menu a:nth-child(2){width:107px}.oh .menu a:nth-child(3){width:120px}.oh .menu a:nth-child(4){width:67px}
.oh .menu a.on{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.06),0 4px 10px -4px rgba(0,0,0,.08)}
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
        <nav className="abs menu in-nav"><a href="#work" className="on">Work</a><a href="#about">The engineer</a><a href="#journey">Field log</a><a href="#writing">Notes</a></nav>
      </div>
    </section>
  );
}

export default OrbitHero;
