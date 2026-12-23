import { expect, test } from "bun:test";
import {
  angleAt,
  bannerHeight,
  bannerHeightOfCapture,
  frameAt,
  stepTime,
} from "../src/lib/film-room";

test("one tap is one frame, forward and back, at 30 and 60 fps", () => {
  for (const fps of [30, 60]) {
    let t = 0;
    for (let i = 1; i <= 200; i++) {
      t = stepTime(t, 1, fps, 10);
      expect(frameAt(t, fps)).toBe(i);
    }
    for (let i = 199; i >= 0; i--) {
      t = stepTime(t, -1, fps, 10);
      expect(frameAt(t, fps)).toBe(i);
    }
  }
});

test("stepping stops at the first and last frame", () => {
  expect(frameAt(stepTime(0, -1, 30, 2), 30)).toBe(0);
  expect(frameAt(stepTime(2, 1, 30, 2), 30)).toBe(59);
});

test("the banner is found again on any capture size", () => {
  for (const [w, h] of [
    [1920, 1080],
    [1080, 1920],
    [720, 1280],
    [1280, 720],
    [1000, 1000],
    [1080, 1350],
    [1000, 1040],
    [607, 1079],
  ] as const) {
    const banner = bannerHeight(w, h);
    expect([w, h, bannerHeightOfCapture(w, h + banner)]).toEqual([w, h, banner]);
  }
});

test("a right angle measures 90", () => {
  expect(angleAt({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(90);
});
