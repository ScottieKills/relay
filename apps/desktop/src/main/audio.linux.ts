// Relay — Copyright (C) 2026 David Ambrozio
// SPDX-License-Identifier: GPL-3.0-or-later

import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { accessSync, constants, statSync } from "node:fs";
import path from "node:path";
import type { AudioBackend } from "./audioBackend";

export function findParec(searchPath = process.env.PATH ?? ""): string | undefined {
  for (const dir of searchPath.split(path.delimiter)) {
    if (!path.isAbsolute(dir)) continue;
    const file = path.join(dir, "parec");
    try {
      accessSync(file, constants.X_OK);
      if (statSync(file).isFile()) return file;
    } catch {
      // Missing or not executable. Try the next PATH entry.
    }
  }
}

/** Leave the first chunk buffered for the shared PCM forwarder. */
export function waitForPcm(child: ChildProcessWithoutNullStreams): Promise<void> {
  return new Promise((resolve, reject) => {
    function finish(error?: Error) {
      clearTimeout(timer);
      child.stdout.off("readable", onReadable);
      child.off("error", finish);
      child.off("exit", onExit);
      if (error) reject(error);
      else resolve();
    }
    function onReadable() {
      if (child.stdout.readableLength > 0) finish();
    }
    function onExit() {
      finish(new Error("Output monitor unavailable"));
    }
    const timer = setTimeout(() => finish(new Error("Timed out waiting for output audio")), 3000);
    child.once("error", finish);
    child.once("exit", onExit);
    child.stdout.on("readable", onReadable);
  });
}

export const linuxAudio: AudioBackend = {
  available: () => !!findParec(),
  async start() {
    const exe = findParec();
    if (!exe) throw new Error("parec not found on PATH");
    // Always request the output monitor. The default input could be a microphone.
    const child = spawn(exe, [
      "--device=@DEFAULT_MONITOR@", "--raw", "--format=float32le",
      "--rate=48000", "--channels=2", "--latency-msec=20", "--client-name=Relay",
    ]);
    try {
      await waitForPcm(child);
    } catch (error) {
      child.kill();
      throw error;
    }
    return { child, mode: { kind: "system" }, stop: () => child.kill() };
  },
};
