import { sfx } from "@/components/head/sfx";
import { glide as air, play } from "@/lib/sound";
import { Flick, Spring, feels, glide, project, rubber } from "@/lib/spring";
import { tick } from "@/lib/use-media";

type Hooks = {
  /** The photo in the light changed. */
  current: (i: number) => void;
  /** The roll is about to get this far, so those pictures are needed. */
  reach: (i: number) => void;
};

/** How far each layer is from the eye: 1 is nearest, and it passes a little faster than the ones behind it. */
const DEPTH = { "-1": 0.955, "0": 1, "1": 1.045 } as Record<string, number>;
const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));

class Card {
  x = 0;
  y = 0;
  w = 0;
  h = 0;
  /** Its middle, along the roll. */
  mid = 0;
  /** Where that is on screen right now. */
  at = 0;
  depth: number;
  shown = true;
  wait = 0;
  shadow: HTMLElement;
  shade: HTMLElement;
  gloss: HTMLElement;
  button: HTMLButtonElement;
  arrive = new Spring(0, feels.open);
  lit = new Spring(0, { response: 0.45, damping: 1 });
  lift = new Spring(0, feels.lift);
  press = new Spring(0, feels.press);
  leanX = new Spring(0, feels.tilt);
  leanY = new Spring(0, feels.tilt);
  asideX = new Spring(0, feels.snap);
  asideY = new Spring(0, feels.snap);
  /** Pixels are visible from a quarter, the rest from a thousandth. */
  springs: [Spring, number][] = [[this.arrive, 1], [this.lit, 1], [this.lift, 1], [this.press, 1], [this.leanX, 1], [this.leanY, 1], [this.asideX, 100], [this.asideY, 100]];
  constructor(public el: HTMLLIElement) {
    this.depth = DEPTH[el.dataset.layer!] ?? 1;
    const part = <E extends HTMLElement>(name: string) => el.querySelector<E>(name)!;
    this.button = part(".print");
    this.shadow = part(".print-shadow");
    this.shade = part(".print-shade");
    this.gloss = part(".print-gloss");
  }
}

/**
 * The photos on their table. One number moves everything: how far the roll has been pulled. All the rest (which photo
 * stands in the light, how the layers slide past each other, where shadows fall) is worked out from it on every frame,
 * and the frames stop when nothing moves.
 */
export function layTable(view: HTMLElement, { current, reach }: Hooks) {
  const cards = [...view.querySelectorAll<HTMLLIElement>("li")].map((el) => new Card(el));
  const lamp = view.querySelector<HTMLElement>(".roll-lamp")!;
  const first = cards[0]!;
  const last = cards.at(-1)!;
  const pos = new Spring(0, feels.snap);
  const lean = new Spring(0, { response: 0.42, damping: 0.6 });
  const lampX = new Spring(0, feels.follow);
  const lampY = new Spring(0, feels.follow);
  let W = 0;
  let H = 0;
  let min = 0;
  let max = 1;
  let phone = false;
  let now = 0;
  let told = 0;
  /** Where the roll is going, which is further than `now` when someone keeps pressing next. */
  let goal = 0;
  let hover = -1;
  let near = false;
  let arrived = false;

  view.dataset.live = "";

  // ---- places ----

  // A phone keeps the light in the middle. A wide screen starts with it on the first photo, at the left margin, and
  // has let it cross to the right by the time the last one arrives, so the roll never begins with an empty half.
  /** The roll has to be here for photo `i` to stand in the light. */
  const stop = (i: number) => (phone ? clamp(cards[i]!.mid, min, max) : min + ((cards[i]!.mid - first.mid) / (last.mid - first.mid)) * (max - min));
  const light = () => (phone ? pos.x : first.mid + clamp((pos.x - min) / (max - min)) * (last.mid - first.mid));

  function measure() {
    W = view.clientWidth;
    H = view.clientHeight;
    phone = W < 760;
    const edge = parseFloat(getComputedStyle(view).paddingLeft);
    const gap = phone ? 18 : 36;
    // A new occasion starts clear of everything before it, with more room than there is between two photos.
    let from = 0;
    cards.forEach((c, i) => {
      c.w = c.el.offsetWidth;
      c.h = c.el.offsetHeight;
      c.y = c.el.offsetTop;
      if (i && c.el.dataset.starts) from = Math.max(...cards.slice(0, i).map((o) => o.x + o.w)) + gap * 3;
      c.x = from;
      // Up against whatever already lies at that height. Low ones slide in under high ones.
      for (const o of cards.slice(0, i)) if (o.y < c.y + c.h && c.y < o.y + o.h) c.x = Math.max(c.x, o.x + o.w + gap);
      const over = cards[i - 1];
      // One above the other, their middles have to differ, or the light can never reach the second.
      if (over && over.x === c.x) c.x += Math.max(48, over.w - c.w);
      c.mid = c.x + c.w / 2;
    });
    min = first.mid + (W / 2 - edge - first.w / 2) / first.depth;
    max = last.mid - (W / 2 - edge - last.w / 2) / last.depth;
    pos.set(stop(now));
    place();
  }
  /** Straight to the photo in the light, without a move. */
  function place() {
    for (const c of cards) c.at = W / 2 + (c.mid - pos.x) * c.depth;
    lampX.set(cards[now]!.at);
    lampY.set(cards[now]!.y + cards[now]!.h / 2);
    for (const c of cards) c.lit.set(c === cards[now] ? 1 : 0);
  }

  const nearest = (x: number) => {
    let best = 0;
    for (let i = 1; i < cards.length; i++) if (Math.abs(stop(i) - x) < Math.abs(stop(best) - x)) best = i;
    return best;
  };

  // ---- the frame ----

  let frame = 0;
  let before = 0;
  let lastX = 0;
  const wake = () => void (near && (frame ||= requestAnimationFrame(run)));

  function run(ms: number) {
    // Two frames can carry the same time, and nothing may be divided by that.
    const dt = clamp(before ? (ms - before) / 1000 : 1 / 60, 0.001, 0.05);
    before = ms;
    if (!hold?.axis && !rolling) pos.step(dt);
    const speed = (pos.x - lastX) / dt;
    lastX = pos.x;
    lean.to = clamp(speed / -2600, -1, 1);
    lean.step(dt);

    // Whoever is under the mouse gets the light. Otherwise it is the one the roll has reached.
    const spot = light();
    if (hover >= 0) now = hover;
    else {
      let best = now;
      for (let i = 0; i < cards.length; i++) if (Math.abs(cards[i]!.mid - spot) < Math.abs(cards[best]!.mid - spot) - 6) best = i;
      if (best !== now) {
        now = best;
        sfx.tick(now / (cards.length - 1));
        if (hold?.touch) tick();
      }
    }
    // While it flies past nobody can read it.
    if (now !== told && Math.abs(speed) < 1500) current((told = now));

    let busy = !!hold?.axis || rolling || told !== now || !pos.near(100) || !lean.near(1);
    cards.forEach((c, i) => {
      c.lit.to = i === now ? 1 : 0;
      c.lift.to = i === hover ? 1 : 0;
      if (c.wait > 0) {
        c.wait -= dt;
        c.arrive.set(1);
        if (c.wait <= 0) c.arrive.to = 0;
        busy = true;
      }
      for (const [s, size] of c.springs) {
        s.step(dt);
        if (s.near(size)) s.set(s.to);
        else busy = true;
      }
    });
    lampX.to = cards[now]!.at;
    lampY.to = cards[now]!.y + cards[now]!.h / 2;
    lampX.step(dt);
    lampY.step(dt);
    busy ||= !lampX.near(200) || !lampY.near(200);
    draw();
    frame = busy && near ? requestAnimationFrame(run) : 0;
    if (!frame) before = 0;
  }

  function draw() {
    const box = view.getBoundingClientRect();
    // How far the table is from the middle of the screen while the page scrolls by.
    const by = clamp((box.top + box.height / 2) / window.innerHeight - 0.5, -1, 1);
    const fast = Math.abs(lean.x);
    const back = phone ? 0.055 : 0.03;
    cards.forEach((c, i) => {
      c.at = W / 2 + (c.mid - pos.x) * c.depth * (1 + 0.05 * fast) + c.arrive.x * W * 0.7;
      const shown = Math.abs(c.at - W / 2) < W / 2 + c.w / 2 + 90;
      if (!shown && !c.shown) return;
      // Photos past the edge give their memory back. Thirty large layers are a lot for a phone.
      if (shown !== c.shown) {
        c.el.style.visibility = shown ? "" : "hidden";
        c.el.style.willChange = shown ? "" : "auto";
      }
      c.shown = shown;
      const lift = c.lift.x;
      const x = c.at - c.w / 2 + c.asideX.x;
      const y = by * (1 - c.depth) * 1100 + c.asideY.x - lift * 14;
      const size = 1 - back * (1 - c.lit.x) + lift * 0.025 - c.press.x * 0.018;
      const turnY = c.leanX.x * 4 + lean.x * 8;
      const turnX = c.leanY.x * -4;
      c.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) perspective(1100px) rotateX(${turnX.toFixed(3)}deg) rotateY(${turnY.toFixed(3)}deg) rotate(${(lean.x * 1.5).toFixed(3)}deg) scale(${size.toFixed(4)})`;
      c.el.style.zIndex = String(i === hover ? 9 : Math.round((c.depth - 0.9) * 40) + (i === now ? 1 : 0));
      // Shadows point away from the lamp, and fall further from a photo that is held up.
      const high = 10 + (c.depth - 0.95) * 130 + lift * 24;
      const away = clamp((c.at - lampX.x) / W, -1, 1);
      c.shadow.style.transform = `translate3d(${(away * high * 1.5).toFixed(2)}px, ${high.toFixed(2)}px, 0) scale(${(1 + lift * 0.03).toFixed(4)})`;
      c.shade.style.opacity = ((1 - c.lit.x) * 0.26).toFixed(3);
      c.gloss.style.opacity = clamp(fast * 0.7 + lift * 0.8).toFixed(3);
      c.gloss.style.transform = `translate3d(${(clamp(away * 60 + c.leanX.x * -16, -60, 60) + 8).toFixed(2)}%, ${(c.leanY.x * -8).toFixed(2)}%, 0)`;
    });
    lamp.style.transform = `translate3d(${lampX.x.toFixed(1)}px, ${lampY.x.toFixed(1)}px, 0)`;
  }

  // ---- moving it ----

  function send(i: number, speed = 0, feel = feels.snap) {
    goal = i;
    pos.feel = feel;
    pos.to = stop(i);
    pos.v = speed;
    reach(i);
    wake();
  }
  /** One photo gets the light, wherever the roll was going. */
  function go(i: number, focus = false) {
    const to = clamp(i, 0, cards.length - 1);
    aim(-1);
    if (i !== to) {
      play("end", { speed: 0.5 });
      return send(to, (i - to) * 700);
    }
    send(to);
    if (focus) cards[to]!.button.focus({ preventScroll: true });
  }
  const end = (x: number) => (x < min ? min + rubber(x - min, W) : x > max ? max + rubber(x - max, W) : x);

  type Hold = { id: number; x: number; y: number; from: number; axis: "" | "x"; touch: boolean; caught: boolean; card?: Card; flick: Flick };
  let hold: Hold | null = null;
  /** A drag ends in a click on whatever lies under the finger. That one is not meant. */
  let eat = false;

  function down(e: PointerEvent) {
    eat = false;
    if (hold || !e.isPrimary || e.button) return;
    const caught = Math.abs(pos.v) > 60;
    if (caught) pos.set(pos.x);
    eat = caught;
    const card = cards.find((c) => c.button.contains(e.target as Node));
    hold = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos.x, axis: "", touch: e.pointerType !== "mouse", caught, card, flick: new Flick() };
    hold.flick.add(e);
    if (card) card.press.to = 1;
    wake();
  }

  function move(e: PointerEvent) {
    if (!hold) return over(e);
    if (e.pointerId !== hold.id) return;
    hold.flick.add(e);
    const dx = e.clientX - hold.x;
    if (!hold.axis) {
      const dy = e.clientY - hold.y;
      if (Math.hypot(dx, dy) < (hold.touch ? 6 : 4)) return;
      if (hold.touch && Math.abs(dy) >= Math.abs(dx)) return drop();
      hold.axis = "x";
      hold.x = e.clientX;
      hold.from = pos.x;
      eat = true;
      aim(-1);
      if (hold.card) hold.card.press.to = 0;
      reach(now + 3);
      view.setPointerCapture(e.pointerId);
      view.dataset.held = "";
      play("pickup", { speed: 0.4 });
      return wake();
    }
    const x = end(hold.from - dx);
    air(Math.abs(hold.flick.speed(e.timeStamp).x) / 2600, (e.clientX / W - 0.5) * 0.6);
    pos.set(x);
  }

  function drop() {
    if (hold?.card) hold.card.press.to = 0;
    const caught = hold?.caught;
    hold = null;
    delete view.dataset.held;
    if (caught) send(nearest(pos.x));
    wake();
  }

  function up(e: PointerEvent) {
    if (!hold || e.pointerId !== hold.id) return;
    const { axis, flick } = hold;
    const speed = e.type === "pointerup" ? -flick.speed(e.timeStamp).x : 0;
    drop();
    if (!axis) return;
    if (pos.x < min || pos.x > max) {
      play("end", { speed: 0.5 });
      return send(pos.x < min ? 0 : cards.length - 1, speed * 0.4, feels.cancel);
    }
    let i = nearest(clamp(pos.x + project(speed), min, max));
    // A clear flick always gets at least to the next one.
    const way = Math.sign(speed);
    if (Math.abs(speed) > 250) while ((stop(i) - pos.x) * way <= 0 && cards[i + way]) i += way;
    send(i, speed, glide(stop(i) - pos.x, speed));
  }

  // ---- the mouse ----

  function over(e: PointerEvent) {
    if (e.pointerType !== "mouse" || Math.abs(pos.v) > 220 || rolling) return;
    const i = cards.findIndex((c) => c.button.contains(e.target as Node));
    if (i !== hover) aim(i);
    const c = cards[i];
    if (!c) return;
    const box = c.button.getBoundingClientRect();
    c.leanX.to = clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    c.leanY.to = clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1);
    wake();
  }
  /** Picks one photo up, and its neighbours make room. */
  function aim(i: number) {
    if (i === hover) return;
    hover = i;
    const it = cards[i];
    for (const c of cards) {
      if (c !== it) c.leanX.to = c.leanY.to = 0;
      const dx = it ? c.at - it.at : 0;
      const dy = it ? c.y + c.h / 2 - it.y - it.h / 2 : 0;
      const far = Math.hypot(dx, dy) || 1;
      const push = it && c !== it ? 13 * clamp(1.5 - far / (it.w + c.w)) : 0;
      c.asideX.to = (dx / far) * push;
      c.asideY.to = (dy / far) * push;
    }
    wake();
  }
  const leave = () => aim(-1);

  // ---- trackpad, keys, page ----

  let rolling = false;
  let rest = 0;
  let pulled = 0;
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (hold) return;
    if (!rolling) {
      pulled = pos.x;
      aim(-1);
      reach(now + 4);
    }
    rolling = true;
    // The trackpad brings its own momentum, so this only follows. Past an end it gives a little.
    pulled = clamp(pulled + e.deltaX * (e.deltaMode ? 16 : 1), min - W * 0.4, max + W * 0.4);
    pos.set(end(pulled));
    clearTimeout(rest);
    rest = window.setTimeout(() => {
      rolling = false;
      send(nearest(pos.x));
    }, 140);
    wake();
  }

  function key(e: KeyboardEvent) {
    const to = { ArrowRight: goal + 1, ArrowLeft: goal - 1, Home: 0, End: cards.length - 1 }[e.key];
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    go(to, true);
  }
  /** Tab and screen readers land on photos that may be far away. */
  function focus(e: FocusEvent) {
    const i = cards.findIndex((c) => c.button === e.target);
    if (i >= 0 && i !== goal && !hold && (e.target as Element).matches(":focus-visible")) send(i);
  }
  const eaten = (e: MouseEvent) => {
    if (!eat || !e.detail) return;
    e.stopPropagation();
    e.preventDefault();
  };
  /** Safari only stops scrolling the page when the touch itself is refused. */
  const refuse = (e: TouchEvent) => hold?.axis && e.cancelable && e.preventDefault();
  const no = (e: Event) => e.preventDefault();

  view.addEventListener("pointerdown", down);
  view.addEventListener("pointermove", move);
  view.addEventListener("pointerup", up);
  view.addEventListener("pointercancel", up);
  view.addEventListener("pointerleave", leave);
  view.addEventListener("click", eaten, true);
  view.addEventListener("dragstart", no);
  view.addEventListener("touchmove", refuse, { passive: false });
  view.addEventListener("wheel", wheel, { passive: false });
  view.addEventListener("keydown", key);
  view.addEventListener("focusin", focus);
  window.addEventListener("scroll", wake, { passive: true });

  measure();
  // They come in from the right the first time the table is seen, one after the other.
  for (const c of cards) if (c.at - c.w / 2 < W) c.arrive.set(1);
  draw();

  const size = new ResizeObserver(() => {
    if (view.clientWidth === W && view.clientHeight === H) return;
    measure();
    draw();
  });
  size.observe(view);
  const close = new IntersectionObserver(
    ([entry]) => {
      near = !!entry?.isIntersecting;
      if (!near) return;
      reach(4);
      wake();
    },
    { rootMargin: "900px 0px" },
  );
  close.observe(view);
  const sight = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting || arrived) return;
      arrived = true;
      cards.filter((c) => c.arrive.x).forEach((c, i) => (c.wait = 0.001 + i * 0.055));
      wake();
    },
    { threshold: 0.2 },
  );
  sight.observe(view);

  return {
    go,
    step: (way: number) => go(goal + way),
    /** Behind the open photo: the roll keeps up unseen, so closing lands in the right place. */
    jump(i: number) {
      hover = -1;
      for (const c of cards) for (const [s] of c.springs) if (s !== c.lit) s.set(0);
      now = told = goal = i;
      pos.set(stop(i));
      lean.set(0);
      lastX = pos.x;
      place();
      current(i);
      reach(i);
      draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      size.disconnect();
      close.disconnect();
      sight.disconnect();
      window.removeEventListener("scroll", wake);
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", up);
      view.removeEventListener("pointerleave", leave);
      view.removeEventListener("click", eaten, true);
      view.removeEventListener("dragstart", no);
      view.removeEventListener("touchmove", refuse);
      view.removeEventListener("wheel", wheel);
      view.removeEventListener("keydown", key);
      view.removeEventListener("focusin", focus);
      delete view.dataset.live;
      for (const c of cards) {
        c.el.style.transform = c.el.style.zIndex = c.el.style.visibility = c.el.style.willChange = "";
        for (const el of [c.shadow, c.shade, c.gloss]) el.removeAttribute("style");
      }
    },
  };
}
