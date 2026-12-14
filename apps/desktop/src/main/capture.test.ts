// Relay — Copyright (C) 2026 David Ambrozio
// SPDX-License-Identifier: GPL-3.0-or-later

import { expect, it, vi } from "vitest";
import { SYSTEM_PICKER_ID } from "@relay/core";
import { selectCapture } from "./capture";

const screen = { id: "screen:1:0" };
const window = { id: "window:2:0" };

it("accepts the single portal selection without another prompt", async () => {
  const choose = vi.fn();
  expect(await selectCapture(SYSTEM_PICKER_ID, true, [window], choose)).toBe(window);
  expect(choose).not.toHaveBeenCalled();
});

it("requires a choice for multiple portal results and respects cancellation", async () => {
  const sources = [screen, window];
  expect(await selectCapture(SYSTEM_PICKER_ID, true, sources, async () => 1)).toBe(window);
  expect(await selectCapture(SYSTEM_PICKER_ID, true, sources, async () => -1)).toBeUndefined();
  expect(await selectCapture(SYSTEM_PICKER_ID, true, [], vi.fn())).toBeUndefined();
});

it("only accepts the chosen ID in the desktop picker and rejects stale IDs", async () => {
  expect(await selectCapture(window.id, false, [screen, window], vi.fn())).toBe(window);
  expect(await selectCapture(window.id, false, [screen], vi.fn())).toBeUndefined();
  expect(await selectCapture(window.id, true, [screen], vi.fn())).toBeUndefined();
});
