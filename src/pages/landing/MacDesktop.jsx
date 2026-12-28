// The Mac desktop from the Figma template: wallpaper, menu bar and dock. Decoration only.
import { useEffect, useState } from 'react';

const art = `${import.meta.env.BASE_URL}landing/`;
const clock = () => {
  const d = new Date();
  const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day.replace(',', '')}\u2002${time}`;
};

export function MenuBar({ app, items }) {
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const t = setInterval(() => setNow(clock()), 15000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="lp-bar" aria-hidden="true">
      <span>
        <img src={`${art}apple.png`} alt="" width="19" height="20" />
        <b>{app}</b>
        {items.map((i) => (
          <span className="lp-bar__item" key={i}>
            {i}
          </span>
        ))}
      </span>
      <span>
        <img className="lp-bar__item" src={`${art}status.png`} alt="" width="125" height="20" />
        <time>{now}</time>
      </span>
    </div>
  );
}

export const Lights = () => (
  <span className="lp-lights" aria-hidden="true">
    <i />
    <i />
    <i />
  </span>
);

export const Dock = () => (
  <img className="lp-dock" src={`${art}dock.webp`} alt="" width="980" height="65" />
);
