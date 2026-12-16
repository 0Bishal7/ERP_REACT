import { useEffect, useRef } from "react";
import type { RefObject } from "react";

const STAGE_WIDTH = 608;
const STAGE_HEIGHT = 320;
const CENTER_X = 304;
const CENTER_Y = 160;
const TAU = Math.PI * 2;

type PlanetRefs = {
  layer: RefObject<HTMLDivElement | null>;
  card: RefObject<HTMLDivElement | null>;
  dot: RefObject<SVGCircleElement | null>;
  tether: RefObject<SVGLineElement | null>;
};

type PlanetConfig = {
  refs: PlanetRefs;
  rx: number;
  ry: number;
  speed: number;
  startAngle: number;
  color: string;
};

function updatePlanet(config: PlanetConfig, angle: number) {
  const { refs, rx, ry, color } = config;
  const card = refs.card.current;
  const dot = refs.dot.current;
  const tether = refs.tether.current;
  if (!card || !dot || !tether) return;

  const cx = CENTER_X + Math.cos(angle) * rx;
  const cy = CENTER_Y + Math.sin(angle) * ry;
  const fromCoreX = cx - CENTER_X;
  const fromCoreY = cy - CENTER_Y;
  const length = Math.hypot(fromCoreX, fromCoreY) || 1;
  const outwardX = fromCoreX / length;
  const outwardY = fromCoreY / length;
  const cardWidth = card.offsetWidth || 160;
  const cardHeight = card.offsetHeight || 86;
  const cardDistance = Math.max(cardWidth, cardHeight) / 2 + 40;
  const cardCenterX = cx + outwardX * cardDistance;
  const cardCenterY = cy + outwardY * cardDistance;
  // Keep the card outside its orbit at every angle. Clamping to the stage
  // edges would pull the outer Logistics card back across its ring.
  const left = cardCenterX - cardWidth / 2;
  const top = cardCenterY - cardHeight / 2;
  const finalCenterX = cardCenterX;
  const finalCenterY = cardCenterY;
  const tetherX = finalCenterX - cx;
  const tetherY = finalCenterY - cy;
  const tetherLength = Math.hypot(tetherX, tetherY) || 1;
  const edgeDistance = Math.min(
    Math.abs(tetherX / tetherLength) > 0 ? (cardWidth / 2) / Math.abs(tetherX / tetherLength) : Infinity,
    Math.abs(tetherY / tetherLength) > 0 ? (cardHeight / 2) / Math.abs(tetherY / tetherLength) : Infinity,
  );
  const front = Math.sin(angle) >= 0;

  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
  card.style.transform = `scale(${front ? 1.04 : 0.88})`;
  card.style.transformOrigin = "center center";
  card.style.opacity = front ? "1" : "0.92";
  refs.layer.current?.style.setProperty("z-index", front ? "30" : "10");

  dot.setAttribute("cx", cx.toFixed(2));
  dot.setAttribute("cy", cy.toFixed(2));
  dot.setAttribute("fill", color);
  tether.setAttribute("x1", cx.toFixed(2));
  tether.setAttribute("y1", cy.toFixed(2));
  tether.setAttribute("x2", (finalCenterX - (tetherX / tetherLength) * edgeDistance).toFixed(2));
  tether.setAttribute("y2", (finalCenterY - (tetherY / tetherLength) * edgeDistance).toFixed(2));
}

export function OrbitIllustration() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const salesLayer = useRef<HTMLDivElement>(null);
  const logisticsLayer = useRef<HTMLDivElement>(null);
  const salesCard = useRef<HTMLDivElement>(null);
  const logisticsCard = useRef<HTMLDivElement>(null);
  const salesDot = useRef<SVGCircleElement>(null);
  const logisticsDot = useRef<SVGCircleElement>(null);
  const salesTether = useRef<SVGLineElement>(null);
  const logisticsTether = useRef<SVGLineElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return undefined;

    const resize = () => {
      stage.style.transform = `scale(${wrapper.clientWidth / STAGE_WIDTH})`;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();

    const planets: PlanetConfig[] = [
      { refs: { layer: salesLayer, card: salesCard, dot: salesDot, tether: salesTether }, rx: 196, ry: 80, speed: 0.25, startAngle: 0, color: "#4c8bf5" },
      { refs: { layer: logisticsLayer, card: logisticsCard, dot: logisticsDot, tether: logisticsTether }, rx: 288, ry: 120, speed: 0.25, startAngle: Math.PI, color: "#818cf8" },
    ];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frameId = 0;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!pausedRef.current && !reducedMotion) elapsed += delta;
      planets.forEach((planet) => updatePlanet(planet, planet.startAngle + elapsed * planet.speed));
      if (!reducedMotion) frameId = requestAnimationFrame(frame);
    };
    frame(last);

    return () => {
      observer.disconnect();
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  return <div ref={wrapperRef} className="orbit-wrapper" onMouseEnter={() => { pausedRef.current = true; }} onMouseLeave={() => { pausedRef.current = false; }}>
    <div ref={stageRef} className="orbit-stage" aria-hidden="true">
      <svg className="orbit-stage-svg" viewBox="0 0 608 320">
        <defs><linearGradient id="orbitOuterGradient" x1="0" x2="1"><stop offset="0" stopColor="#8b8ff0" /><stop offset="1" stopColor="#5b7cfa" /></linearGradient></defs>
        <ellipse className="orbit-stage-outer" cx="304" cy="160" rx="288" ry="120" />
        <ellipse className="orbit-stage-inner" cx="304" cy="160" rx="196" ry="80" />
      </svg>
      <div className="orbit-core-fixed"><strong>ERP</strong><small>CORE</small></div>
      <div ref={salesLayer} className="orbit-planet-layer orbit-planet-layer-sales"><svg viewBox="0 0 608 320"><line ref={salesTether} className="orbit-stage-tether orbit-stage-tether-sales" x1="304" y1="160" x2="304" y2="160" /><circle ref={salesDot} className="orbit-stage-dot orbit-stage-dot-sales" cx="304" cy="160" r="5" /></svg><div ref={salesCard} className="orbit-stage-card"><strong>Sales</strong><small><i />Pipeline active</small><b>+24.8%</b></div></div>
      <div ref={logisticsLayer} className="orbit-planet-layer orbit-planet-layer-logistics"><svg viewBox="0 0 608 320"><line ref={logisticsTether} className="orbit-stage-tether orbit-stage-tether-logistics" x1="304" y1="160" x2="304" y2="160" /><circle ref={logisticsDot} className="orbit-stage-dot orbit-stage-dot-logistics" cx="304" cy="160" r="5" /></svg><div ref={logisticsCard} className="orbit-stage-card"><strong>Logistics</strong><small><i />12 shipments on route</small><b>98.6%</b></div></div>
    </div>
  </div>;
}
