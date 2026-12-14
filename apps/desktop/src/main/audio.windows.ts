// Relay — Copyright (C) 2026 David Ambrozio
// SPDX-License-Identifier: GPL-3.0-or-later

import { execFile, spawn } from "node:child_process";
import type { AudioBackend, AudioMode } from "./audioBackend";
import { resolveNativeTool } from "./nativeTools";
import { hwndFromSourceId, listOpenWindows } from "./windowList";

// System audio for a broadcast, from native/audiocap (WASAPI process
// loopback). Chromium's own loopback captures the whole system, Discord's
// voice chat included; audiocap can capture one app, or everything but one.

function findDiscordRoot(exe: string): Promise<number | null> {
  return new Promise((resolve) => {
    execFile(exe, ["--find-discord"], { timeout: 3000, windowsHide: true }, (error, stdout) => {
      const pid = Number.parseInt(String(stdout).trim(), 10);
      resolve(error || !Number.isFinite(pid) ? null : pid);
    });
  });
}

/**
 * Which sound goes with a source:
 * - a window: only its app (the window owner's process tree). Discord is
 *   naturally left out unless you're sharing Discord itself.
 * - a monitor (or a window we can't attribute, e.g. UWP frames owned by
 *   ApplicationFrameHost): everything except Discord's process tree, or
 *   the whole system when Discord isn't running.
 */
export async function resolveAudioMode(exe: string, sourceId: string): Promise<AudioMode> {
  const hwnd = hwndFromSourceId(sourceId);
  if (hwnd !== null) {
    const windows = await listOpenWindows();
    const owner = windows?.find((window) => window.hwnd === hwnd);
    if (owner && owner.pid > 0 && owner.exe.toLowerCase() !== "applicationframehost.exe") {
      return { kind: "include", pid: owner.pid };
    }
  }
  const discord = await findDiscordRoot(exe);
  return discord !== null ? { kind: "exclude", pid: discord } : { kind: "system" };
}

function argsFor(mode: AudioMode): string[] {
  if (mode.kind === "include") return ["--include", String(mode.pid)];
  if (mode.kind === "exclude") return ["--exclude", String(mode.pid)];
  return ["--system"];
}

export const windowsAudio: AudioBackend = {
  available: () => resolveNativeTool("audiocap") !== null,
  async start(sourceId) {
    const exe = resolveNativeTool("audiocap");
    if (!exe) throw new Error("audiocap.exe not found");
    const mode = await resolveAudioMode(exe, sourceId);
    const child = spawn(exe, argsFor(mode), { windowsHide: true });
    return {
      child,
      mode,
      stop() {
        // Closing stdin is audiocap's clean stop signal. Kill if it lingers.
        child.stdin.end();
        const timer = setTimeout(() => child.kill(), 1000);
        child.once("exit", () => clearTimeout(timer));
      },
    };
  },
};
