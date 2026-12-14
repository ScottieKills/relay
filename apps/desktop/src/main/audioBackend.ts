// Relay — Copyright (C) 2026 David Ambrozio
// SPDX-License-Identifier: GPL-3.0-or-later

import type { ChildProcessWithoutNullStreams } from "node:child_process";

export type AudioMode = { kind: "include"; pid: number } | { kind: "exclude"; pid: number } | { kind: "system" };

/** Each backend supplies interleaved stereo float32 PCM at 48 kHz. */
export interface AudioInput {
  child: ChildProcessWithoutNullStreams;
  mode: AudioMode;
  stop(): void;
}

export interface AudioBackend {
  available(): boolean;
  start(sourceId: string): Promise<AudioInput>;
}
