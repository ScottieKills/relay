// Relay — Copyright (C) 2026 David Ambrozio
// SPDX-License-Identifier: GPL-3.0-or-later

import { SYSTEM_PICKER_ID } from "@relay/core";

/**
 * PipeWire normally returns one user-approved source for both capture types.
 * If an implementation enumerates candidates instead, ask before sharing.
 */
export async function selectCapture<T extends { id: string }>(
  id: string,
  systemPicker: boolean,
  sources: T[],
  choose: (sources: T[]) => Promise<number>,
): Promise<T | undefined> {
  if (!systemPicker) return sources.find((source) => source.id === id);
  if (id !== SYSTEM_PICKER_ID || sources.length === 0) return undefined;
  if (sources.length === 1) return sources[0];
  return sources[await choose(sources)];
}
