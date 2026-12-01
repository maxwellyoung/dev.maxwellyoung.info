import test from "node:test";
import assert from "node:assert/strict";
import { canonFeed } from "./canonFeed";
import {
  buildPublicCanonPayload,
  CANON_PUBLIC_ORIGIN,
} from "./canonPublicPayload";

test("public canon payload resolves versioned art URLs on dev-folio origin", () => {
  const payload = buildPublicCanonPayload(canonFeed);
  assert.equal(payload.origin, CANON_PUBLIC_ORIGIN);
  assert.equal(payload.generatedAt, canonFeed.generatedAt);
  assert.equal(payload.now.length, canonFeed.now.length);

  for (const item of payload.now) {
    if (!item.art) continue;
    const expected = `${CANON_PUBLIC_ORIGIN}${item.art.src}?v=${encodeURIComponent(canonFeed.generatedAt)}`;
    assert.equal(item.art.url, expected);
    assert.ok(item.art.w > 0 && item.art.h > 0);
  }
});
