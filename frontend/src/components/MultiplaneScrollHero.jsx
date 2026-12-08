import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* ------------------------------------------------------------------------------------------
 * Multiplane Scroll Hero (Plain JSX)
 *
 * A scene split into aligned depth planes (all the same size, farthest first). Scrolling
 * into a scene flies each plane in from below, far to near, until the composition assembles;
 * scrolling on peels the nearest planes away first. Several scenes play back to back.
 * Respects prefers-reduced-motion (opens on the assembled image with a motion opt-in).
 * ---------------------------------------------------------------------------------------- */

export const MULTIPLANE_POSTER_PROGRESS = 0.55;
const posterStart = 0.4;
const posterEnd = 0.7;
const entryOverlap = 0.1;
const entryFirst = -0.04;
const fadeSpan = 0.2;
const smoothingHalfLife = 0.06;
const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
];
const reducedQuery = '(prefers-reduced-motion: reduce)';
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function unit(value) {
  return Math.max(0, Math.min(1, value));
}

function easeInterval(value, start, end) {
  const t = unit((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function entryWindow(index, count) {
  const step = (posterStart - entryFirst) / (count + entryOverlap);
  const start = entryFirst + index * step;
  return [start, Math.min(posterStart, start + step * (1 + entryOverlap))];
}

/** Scroll progress for each depth stop: just before the next plane starts to move. */
// eslint-disable-next-line react-refresh/only-export-components
export function multiplaneStops(total) {
  const count = Math.max(1, total - 1);
  const stops = [
    0,
    ...Array.from({ length: count }, (_, index) =>
      index < count - 1 ? entryWindow(index + 1, count)[0] : entryWindow(index, count)[1]
    ),
  ];
  stops[stops.length - 1] = MULTIPLANE_POSTER_PROGRESS;
  return stops;
}

function poseLayer(plane, index, count, progress) {
  const depth = index / Math.max(1, count - 1);
  const [enterStart, enterEnd] = entryWindow(index, count);
  const entered = easeInterval(progress, enterStart, enterEnd);
  const leaveStart = posterEnd + (1 - depth) * 0.17; // nearer planes leave first
  const left = easeInterval(progress, leaveStart, leaveStart + 0.13);
  if (entered === 1 && left === 0) {
    plane.style.transform = 'none';
    plane.style.opacity = '1';
    return true;
  }
  const approaching = 1 - entered;
  const x = -approaching * (0.35 + depth * 1.35) + left * (0.55 + depth * 1.55);
  const y = approaching * (12 + depth * 77) + left * (17 + depth * 78);
  const scale = 1 + approaching * (0.035 + depth * 0.12) + left * (0.08 + depth * 0.48);
  plane.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${scale.toFixed(5)})`;
  plane.style.opacity = (unit(entered / fadeSpan) * unit((1 - left) / fadeSpan)).toFixed(4);
  return entered > 0.97 && left < 0.03;
}

function scrollParent(element) {
  let parent = element ? element.parentElement : null;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    if (/^(auto|scroll|overlay)$/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return undefined;
}

function subscribeReduced(update) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}

/** The scroll engine: a pinned viewport whose planes are posed from scroll progress. */
const Stage = forwardRef(function Stage(
  { planes, scrollLength, animate, label, className, style, children, onProgress },
  ref
) {
  const track = useRef(null);
  const viewport = useRef(null);
  const artwork = useRef(null);
  const controller = useRef(null);
  const progressCallback = useRef(onProgress);
  const distance = Number.isFinite(scrollLength) ? Math.max(0, scrollLength) : 4.2;
  const total = planes.length;

  useIsoLayoutEffect(() => {
    progressCallback.current = onProgress;
  }, [onProgress]);

  useImperativeHandle(
    ref,
    () => ({
      scrollToProgress(value, behavior = 'auto') {
        if (!Number.isFinite(value)) return;
        const movement = window.matchMedia(reducedQuery).matches ? 'instant' : behavior;
        const trigger = controller.current;
        if (!trigger) {
          track.current?.scrollIntoView({ block: 'start', behavior: movement });
          return;
        }
        const top = trigger.start + unit(value) * (trigger.end - trigger.start);
        (scrollParent(track.current) ?? window).scrollTo({ top, behavior: movement });
      },
    }),
    []
  );

  useIsoLayoutEffect(() => {
    const root = track.current;
    const pin = viewport.current;
    const art = artwork.current;
    if (!root || !pin || !art) return undefined;

    const layers = Array.from(art.children);
    const scroller = scrollParent(root);
    let previous = -1;
    let refreshFrame = 0;
    let lastPanelHeight = pin.clientHeight;

    function paint(raw) {
      const progress = unit(raw);
      if (progress === previous) return;
      previous = progress;
      const phase =
        progress < posterStart ? 'entry' : progress > posterEnd ? 'exit' : 'poster';
      let assembled = layers.length ? 1 : 0;
      for (let index = 1; index < layers.length; index++) {
        if (poseLayer(layers[index], index - 1, layers.length - 1, progress)) assembled++;
      }
      root.style.setProperty('--msh-progress', progress.toFixed(5));
      root.dataset.phase = phase;
      progressCallback.current?.(progress, { phase, assembled, total });
    }

    // Ease the painted scene toward the scroll position so wheel notches glide instead of step.
    let shown = -1;
    let goal = 0;
    let glideFrame = 0;
    let lastTime = 0;
    function glide(now) {
      const seconds = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      shown += (goal - shown) * (1 - 0.5 ** (seconds / smoothingHalfLife));
      if (Math.abs(goal - shown) < 0.0002) shown = goal;
      paint(shown);
      glideFrame = shown === goal ? 0 : requestAnimationFrame(glide);
    }
    function snap(progress) {
      cancelAnimationFrame(glideFrame);
      glideFrame = 0;
      goal = shown = progress;
      paint(progress);
    }
    function follow(progress) {
      goal = progress;
      if (shown < 0) return snap(progress);
      if (glideFrame) return;
      lastTime = performance.now();
      glideFrame = requestAnimationFrame(glide);
    }
    function sizePanel() {
      if (scroller) root.style.setProperty('--msh-scroller-height', `${scroller.clientHeight}px`);
    }

    sizePanel();
    if (!animate || distance === 0 || layers.length <= 1) {
      delete root.dataset.pinned;
      snap(MULTIPLANE_POSTER_PROGRESS);
    } else {
      root.dataset.pinned = 'true';
      gsap.registerPlugin(ScrollTrigger);
      controller.current = ScrollTrigger.create({
        trigger: root,
        scroller,
        start: 'top top',
        end: () => '+=' + Math.max(1, root.offsetHeight - pin.offsetHeight),
        onRefresh: (self) => snap(self.progress),
        onUpdate: (self) => follow(self.progress),
      });
      snap(controller.current.progress);
    }

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            sizePanel();
            if (lastPanelHeight === pin.clientHeight) return;
            lastPanelHeight = pin.clientHeight;
            cancelAnimationFrame(refreshFrame);
            refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
          })
        : null;
    observer?.observe(pin);
    if (scroller) observer?.observe(scroller);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(refreshFrame);
      cancelAnimationFrame(glideFrame);
      controller.current?.kill();
      controller.current = null;
      delete root.dataset.pinned;
    };
  }, [distance, total, animate]);

  return (
    <section
      ref={track}
      aria-label={label}
      className={['msh-stage', className].filter(Boolean).join(' ')}
      data-phase="poster"
      style={{ ...style, '--msh-length': distance }}
    >
      <div ref={viewport} className="msh-viewport">
        <div ref={artwork} className="msh-art">
          {planes.map((plane, index) => (
            <div key={index} className="msh-plane">
              <img
                src={plane.src}
                alt={index === 0 ? (plane.alt ?? '') : ''}
                draggable={false}
                decoding="async"
                loading={index < 2 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
        </div>
        {children != null && <div className="msh-overlay">{children}</div>}
      </div>
    </section>
  );
});

function Scene({
  scene,
  hasNext,
  scrollLength,
  eyebrow,
  showTitles,
  showDepthStops,
  motion,
}) {
  const total = scene.planes.length;
  const totalWord = NUMBER_WORDS[total] ?? String(total);
  const stops = multiplaneStops(total);
  const stage = useRef(null);
  const viewButton = useRef(null);
  const prefersStill = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false
  );
  const [motionEnabled, setMotionEnabled] = useState(false);
  const still = motion === 'still' || (motion === 'system' && prefersStill && !motionEnabled);
  const offerMotion = motion === 'system' && prefersStill;
  const [state, setState] = useState({ phase: 'entry', assembled: 1, total });
  const [ended, setEnded] = useState(false);

  const onProgress = useCallback((progress, next) => {
    setState((previous) =>
      previous.phase === next.phase && previous.assembled === next.assembled ? previous : next
    );
    setEnded(progress > 0.985);
  }, []);

  const seek = (to) => stage.current?.scrollToProgress(to, 'smooth');
  const showRestart = state.phase === 'poster' || ended;
  const cue =
    state.phase === 'entry'
      ? 'Scroll to assemble'
      : ended
      ? hasNext
        ? 'Keep scrolling'
        : 'Scroll up to rebuild'
      : 'Scroll to peel away';

  return (
    <Stage
      ref={stage}
      planes={scene.planes}
      scrollLength={scrollLength}
      animate={!still}
      onProgress={onProgress}
      label={`${scene.title}${scene.description ? `, ${scene.description}` : ''}, assembled in ${totalWord} depth planes`}
      className={still ? 'msh-still' : undefined}
      style={{
        '--msh-focus': scene.focus ?? '50% 50%',
        '--msh-phone-focus': scene.phoneFocus ?? scene.focus ?? '50% 50%',
      }}
    >
      <div className="msh-top">
        <div className="msh-mast">
          <span className="msh-mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>{eyebrow}</span>
        </div>
        <div className="msh-actions">
          {offerMotion && motionEnabled && (
            <button
              type="button"
              className="msh-motion-choice"
              onClick={() => {
                setMotionEnabled(false);
                requestAnimationFrame(() => viewButton.current?.focus());
              }}
            >
              Still view
            </button>
          )}
          {(offerMotion || !still) && (
            <button
              ref={viewButton}
              type="button"
              className="msh-view"
              onClick={() =>
                still ? setMotionEnabled(true) : seek(showRestart ? 0 : MULTIPLANE_POSTER_PROGRESS)
              }
            >
              <span>
                {still
                  ? 'Enable scroll motion'
                  : showRestart
                  ? 'Replay'
                  : 'View composition'}
              </span>
              <span
                className={still ? 'msh-play' : showRestart ? 'msh-replay' : 'msh-frame'}
                aria-hidden="true"
              >
                {still ? '▸' : showRestart ? '↺' : ''}
              </span>
            </button>
          )}
        </div>
      </div>

      {showTitles && (
        <div className="msh-intro">
          <h2>{scene.title}</h2>
          {scene.subtitle && <p>{scene.subtitle}</p>}
        </div>
      )}

      {showDepthStops && !still && (
        <div className="msh-bottom">
          <div className="msh-cue">
            <span className="msh-arrow" data-up={ended && !hasNext} aria-hidden="true">
              ↓
            </span>
            <span>{cue}</span>
          </div>
          <nav
            className="msh-depths"
            aria-label={`Explore the ${totalWord} depth planes of ${scene.title}`}
          >
            <span
              className="msh-count"
              aria-label={`${state.assembled} of ${totalWord} planes in place`}
            >
              <b>{String(state.assembled).padStart(2, '0')}</b>
              <span>/</span>
              {String(total).padStart(2, '0')}
            </span>
            <div className="msh-stops">
              {scene.planes.map((plane, index) => (
                <button
                  key={`${plane.name}-${index}`}
                  type="button"
                  className="msh-stop"
                  data-in={index < state.assembled}
                  aria-current={index + 1 === state.assembled ? 'step' : undefined}
                  aria-label={`Show plane ${index + 1}, ${plane.name}`}
                  onClick={() => seek(stops[index])}
                >
                  <span className="msh-bar" aria-hidden="true" />
                  <span className="msh-tip" aria-hidden="true">
                    {plane.name}
                  </span>
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}
    </Stage>
  );
}

export function MultiplaneScrollHero({
  scenes,
  scrollLength = 4.2,
  eyebrow = 'SwiftParcel',
  showTitles = true,
  showDepthStops = true,
  motion = 'system',
  className,
  style,
}) {
  return (
    <div className={['msh-root', className].filter(Boolean).join(' ')} style={style}>
      <style>{CSS}</style>
      {scenes.map((scene, index) => (
        <Scene
          key={`${scene.title}-${index}`}
          scene={scene}
          hasNext={index < scenes.length - 1}
          scrollLength={scrollLength}
          eyebrow={eyebrow}
          showTitles={showTitles}
          showDepthStops={showDepthStops}
          motion={motion}
        />
      ))}
    </div>
  );
}

export default MultiplaneScrollHero;

const CSS = `
.msh-root{--msh-margin:clamp(22px,4.3vw,78px);--msh-paper:#f5f0e6;--msh-ink:#24242b;--msh-display:Georgia,"Times New Roman",serif;
  position:relative;width:100%;font-family:"Plus Jakarta Sans","Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:var(--msh-paper)}
.msh-root *{box-sizing:border-box}
.msh-stage{--msh-progress:.55;--msh-panel:var(--msh-scroller-height,100svh);--msh-intro:clamp(0,calc(1 - var(--msh-progress) * 4.8),1);
  position:relative;isolation:isolate;width:100%;min-width:0}
.msh-stage[data-pinned]{height:calc(var(--msh-panel) * (1 + var(--msh-length)))}
.msh-viewport{position:relative;width:100%;height:var(--msh-panel);overflow:hidden;isolation:isolate;background:#c9d3d6}
.msh-stage[data-pinned]>.msh-viewport{position:sticky;top:0}
.msh-art,.msh-overlay,.msh-plane{position:absolute;inset:0}
.msh-art{pointer-events:none}
.msh-plane{transform-origin:50% 72%;will-change:transform,opacity}
.msh-plane img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;object-position:var(--msh-focus,50% 50%);user-select:none}
.msh-overlay{z-index:1;pointer-events:none}
.msh-overlay :is(a,button){pointer-events:auto}
.msh-overlay::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:var(--msh-intro);
  background:linear-gradient(0deg,#0e152612,transparent 50%),linear-gradient(90deg,#25263830,transparent 58%)}
.msh-root button{font-family:inherit;cursor:pointer}
.msh-root button:focus-visible{outline:2px solid currentColor;outline-offset:5px}
.msh-top,.msh-bottom{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:16px;padding-inline:var(--msh-margin)}
.msh-top{top:0;height:calc(82px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);color:var(--msh-ink);z-index:2}
.msh-mast{display:inline-flex;align-items:center;gap:12px;font-weight:600;font-size:13px;letter-spacing:-.012em}
.msh-mark{display:grid;width:25px;gap:3px;justify-items:center}
.msh-mark i{width:22px;height:3px;background:currentColor;transform:skewX(-35deg)}
.msh-mark i:first-child{width:11px}.msh-mark i:nth-child(2){width:17px}
.msh-actions{display:flex;align-items:center;gap:12px}
.msh-motion-choice{border:0;padding:6px 1px;color:inherit;background:transparent;font-size:12px;text-decoration:underline;text-underline-offset:3px}
.msh-view{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:38px;padding:8px 15px;border:1px solid #35313b62;border-radius:30px;color:inherit;background:#f7efeb40;font-size:12px;font-weight:550;backdrop-filter:blur(6px)}
.msh-view:hover{background:#f7efeb94}
.msh-frame{width:12px;height:12px;background:linear-gradient(currentColor,currentColor) top left/5px 1.5px,linear-gradient(currentColor,currentColor) top left/1.5px 5px,linear-gradient(currentColor,currentColor) bottom right/5px 1.5px,linear-gradient(currentColor,currentColor) bottom right/1.5px 5px;background-repeat:no-repeat}
.msh-replay{font-size:18px;line-height:12px}
.msh-intro{position:absolute;left:var(--msh-margin);bottom:clamp(110px,18vh,200px);color:var(--msh-paper);opacity:var(--msh-intro);translate:0 calc(var(--msh-progress) * -12vh);text-shadow:0 1px 12px #26283833}
.msh-intro h2{font:400 clamp(96px,13.2vw,225px)/.9 var(--msh-display);letter-spacing:-.05em;margin:0 0 18px -.035em}
.msh-intro p{font-size:clamp(15px,1.18vw,20px);line-height:1.3;margin:0;letter-spacing:-.018em}
.msh-bottom{bottom:0;z-index:1;height:calc(78px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);background:linear-gradient(0deg,#141a2bbe,#141a2b00)}
.msh-bottom::before{content:"";position:absolute;top:0;left:var(--msh-margin);right:var(--msh-margin);border-top:1px solid #f2eee563}
.msh-cue,.msh-depths,.msh-stops,.msh-count{display:flex;align-items:center}
.msh-cue{gap:10px;font-size:12px;font-weight:550;white-space:nowrap}
.msh-arrow{font-size:19px;font-weight:400;line-height:1}
.msh-arrow[data-up="true"]{transform:rotate(180deg)}
.msh-depths{gap:18px}
.msh-count{gap:7px;font:400 11px/1.2 ui-monospace,"SFMono-Regular",Consolas,monospace;font-variant-numeric:tabular-nums}
.msh-count b{font-weight:700}.msh-count span{opacity:.6}
.msh-stop{position:relative;display:grid;place-items:center;border:0;background:none;color:var(--msh-paper);width:25px;min-height:42px;padding:2px}
.msh-bar{width:100%;height:3px;background:#f5f0e657;transition:height .15s}
.msh-stop[data-in="true"] .msh-bar{background:var(--msh-paper)}
.msh-stop:is(:hover,:focus-visible) .msh-bar{height:5px}
.msh-tip{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 8px;border-radius:3px;background:#202634;color:#fff9ef;font-size:11px}
.msh-stop:is(:hover,:focus-visible) .msh-tip{display:block}
.msh-stop:last-child .msh-tip{left:auto;right:0;transform:none}
.msh-still .msh-intro{opacity:1;translate:none}
.msh-still .msh-intro h2{font-size:clamp(50px,min(9vw,15vh),145px)}
@media (max-width:600px){
  .msh-top{height:calc(66px + env(safe-area-inset-top,0px))}
  .msh-mast{gap:8px;font-size:12px}
  .msh-view{min-height:34px;padding:7px 11px;gap:8px}
  .msh-bottom{height:calc(68px + env(safe-area-inset-bottom,0px))}
  .msh-cue{gap:6px;font-size:11px}.msh-depths{gap:8px}.msh-stop{width:24px}
  .msh-count{font-size:10px;gap:3px}.msh-intro{bottom:17vh}
}
@media (max-width:420px){.msh-count{display:none}.msh-bottom{gap:8px}.msh-stop{width:20px}.msh-cue span:last-child{overflow:hidden;text-overflow:ellipsis}}
@media (min-aspect-ratio:11/5){
  .msh-viewport{background:#1d2331}
  .msh-art{width:calc(var(--msh-panel) * 1.75);left:50%;right:auto;translate:-50% 0;overflow:hidden}
  .msh-top{color:var(--msh-paper)}
  .msh-view{background:#1d2331b3;border-color:#f6efe366}
  .msh-intro{bottom:21%}.msh-intro h2{font-size:clamp(52px,15vh,150px);margin-bottom:6px}
  .msh-bottom{height:52px}
}
@media (max-aspect-ratio:1/2) and (max-width:600px){
  .msh-viewport{background:#1d2331}
  .msh-art{top:calc(50% - 72vw + 20px);bottom:auto;height:144vw;overflow:hidden}
  .msh-plane img{object-position:var(--msh-phone-focus,50% 50%)}
  .msh-top{color:var(--msh-paper)}
  .msh-view{background:transparent;border-color:#f6efe366}
  .msh-overlay::before{display:none}
  .msh-intro{top:max(55px,calc(50% - 72vw - 62px));bottom:auto;right:var(--msh-margin);display:flex;flex-wrap:wrap;align-items:baseline;column-gap:14px;row-gap:2px;opacity:1;translate:none}
  .msh-intro h2{margin:0;font-size:clamp(45px,7.5vh,68px)}
  .msh-intro p{font-size:12px}
  .msh-bottom{background:none}
}
@media (prefers-reduced-motion:reduce){.msh-bar{transition:none}}
`;
