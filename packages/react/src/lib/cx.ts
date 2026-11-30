/** Join class names, skipping falsy values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** `true` → "" (presence attribute), falsy → undefined (absent). */
export function flag(on: boolean | undefined): '' | undefined {
  return on ? '' : undefined;
}
