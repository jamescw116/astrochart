import { turn } from "../src/angles.ts";

/**
 * Moves things on a circle apart until each has the room it needs, and as little as possible: the sum of the squares of all moves is the smallest there is.
 * `room` is how many degrees each one needs. The result is in the order of the input.
 */
export function spread(at: readonly number[], room: readonly number[]): number[] {
  const n = at.length;
  if (n < 2) return at.map(turn);
  const all = room.reduce((a, b) => a + b, 0), scale = all > 360 ? 360 / all : 1;
  const order = at.map((a, i) => ({ i, a: turn(a), half: (room[i]! * scale) / 2 })).sort((p, q) => p.a - q.a);

  // Cut the circle where it is emptiest, so that nothing has to be pushed over the cut
  let cut = 0, widest = -1;
  order.forEach((p, k) => { const gap = turn(p.a - order[(k + n - 1) % n]!.a); if (gap > widest) { widest = gap; cut = k; } });
  const line = [...order.slice(cut), ...order.slice(0, cut)], start = line[0]!.a;

  // Without the room before each, they only have to stay in order: those that do not are put together at their mean
  let before = 0;
  const blocks: { sum: number; count: number }[] = [], offsets: number[] = [];
  line.forEach((p, k) => {
    before += k === 0 ? 0 : line[k - 1]!.half + p.half;
    offsets.push(before);
    blocks.push({ sum: turn(p.a - start) - before, count: 1 });
    for (let last = blocks.at(-1)!, prev = blocks.at(-2); prev && prev.sum / prev.count > last.sum / last.count; last = prev, prev = blocks.at(-2)) {
      prev.sum += last.sum; prev.count += last.count; blocks.pop();
    }
  });

  const out = new Array<number>(n);
  let k = 0;
  for (const b of blocks) for (let j = 0; j < b.count; j++, k++) out[line[k]!.i] = turn(start + b.sum / b.count + offsets[k]!);
  return out;
}
