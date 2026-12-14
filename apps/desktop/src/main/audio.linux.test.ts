// Relay — Copyright (C) 2026 David Ambrozio
// SPDX-License-Identifier: GPL-3.0-or-later

import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { afterEach, expect, it, vi } from "vitest";
import { findParec, waitForPcm } from "./audio.linux";

function capture() {
  const child = Object.assign(new EventEmitter(), { stdout: new PassThrough() });
  const ready = waitForPcm(child as unknown as ChildProcessWithoutNullStreams);
  return { child, ready };
}

afterEach(() => vi.useRealTimers());

it("keeps listening after an empty notification and preserves the first PCM frame", async () => {
  const { child, ready } = capture();
  child.stdout.emit("readable");
  const frame = Buffer.alloc(8, 1);
  child.stdout.write(frame);
  await ready;
  expect(child.stdout.listenerCount("readable")).toBe(0);
  expect(child.stdout.read()).toEqual(frame);
  expect(child.listenerCount("exit")).toBe(0);
});

it("cleans up on startup timeout", async () => {
  vi.useFakeTimers();
  const { child, ready } = capture();
  vi.advanceTimersByTime(3000);
  await expect(ready).rejects.toThrow("Timed out");
  expect(child.stdout.listenerCount("readable")).toBe(0);
  expect(child.listenerCount("error")).toBe(0);
});

it("rejects early exit with no audio", async () => {
  const { child, ready } = capture();
  child.emit("exit", 1);
  await expect(ready).rejects.toThrow("unavailable");
  expect(child.stdout.listenerCount("readable")).toBe(0);
});

it.runIf(process.platform === "linux")("finds executable parec on PATH and skips non-executable files", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "relay-path-"));
  try {
    const bin = path.join(dir, "bin");
    mkdirSync(bin);
    writeFileSync(path.join(dir, "parec"), "", { mode: 0o644 });
    expect(findParec(dir)).toBeUndefined();
    const exe = path.join(bin, "parec");
    writeFileSync(exe, "", { mode: 0o755 });
    expect(findParec([dir, bin].join(path.delimiter))).toBe(exe);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
