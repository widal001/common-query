import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import {
  parseSnapshot,
  serializeSnapshot,
} from "../src/lib/playground/share.ts";

test("oversized drafts are rejected before sharing and during expansion", async () => {
  const draft = { input: "x".repeat(1024 * 1024), query: "{}" };
  await assert.rejects(serializeSnapshot(draft), /limit/);
  const fragment =
    "#v1:" + deflateSync(JSON.stringify(draft)).toString("base64url");
  await assert.rejects(parseSnapshot(fragment), /too large/);
});
