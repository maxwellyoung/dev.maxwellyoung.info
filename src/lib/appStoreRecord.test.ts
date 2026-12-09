import assert from "node:assert/strict";
import test from "node:test";
import { appStoreRecordLine } from "./appStoreRecord";

test("release record line states counts and the fastest launch", () => {
  assert.equal(
    appStoreRecordLine({ releases: 27, liveApps: 5, since: "Nov 2025", fastestLaunch: { app: "doomscroll", days: 1 }, asOf: "Dec 2026" }),
    "27 App Store releases across 5 live apps since Nov 2025. doomscroll went from first build to the store in 1 day.",
  );
});

test("pluralises days", () => {
  assert.match(
    appStoreRecordLine({ releases: 3, liveApps: 1, since: "Jan 2026", fastestLaunch: { app: "Holdspace", days: 2 }, asOf: "Dec 2026" }),
    /in 2 days\.$/,
  );
});
