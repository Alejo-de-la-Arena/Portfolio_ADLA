/** Positive index after any number of turns, including turns to the left. */
export function circularIndex(position: number, count: number): number {
  return count > 0 ? ((position % count) + count) % count : 0;
}

/** Nearest copy of an item on a circular strip. The wrap happens behind the viewport, not at its centre. */
export function circularDistance(index: number, position: number, count: number): number {
  return count > 0 ? circularIndex(index - position + count / 2, count) - count / 2 : 0;
}

export function nearestPosition(position: number, index: number, count: number): number {
  return position + circularDistance(index, position, count);
}
