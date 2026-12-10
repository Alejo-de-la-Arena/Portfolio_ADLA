import { expect, it } from "vitest";
import { circularDistance, circularIndex, nearestPosition } from "./carousel";

it("keeps both neighbours populated at the last/first boundary", () => {
  expect(circularDistance(14, 0, 15)).toBe(-1);
  expect(circularDistance(0, 14, 15)).toBe(1);
  expect(circularIndex(-1, 15)).toBe(14);
  expect(circularIndex(15, 15)).toBe(0);
});

it("preserves fractional movement over many turns in either direction", () => {
  expect(circularDistance(0, 1500.25, 15)).toBe(-0.25);
  expect(circularDistance(0, -1500.25, 15)).toBe(0.25);
  expect(circularIndex(-7001, 7)).toBe(6);
});

it("takes the shortest route for a click or Home/End", () => {
  expect(nearestPosition(14, 0, 15)).toBe(15);
  expect(nearestPosition(0, 14, 15)).toBe(-1);
  expect(nearestPosition(-8, 0, 7)).toBe(-7);
});
