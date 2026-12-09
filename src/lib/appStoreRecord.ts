// Public App Store release history for Maxwell's own apps, read from App Store
// Connect on 10 Dec 2026. Counts only versions that reached sale (live now or
// replaced by a later live version); TestFlight builds and versions in review
// are excluded. Refresh by re-reading App Store Connect, not by estimating.
export interface AppStoreRecord {
  releases: number;
  liveApps: number;
  since: string;
  fastestLaunch: { app: string; days: number };
  asOf: string;
}

export const appStoreRecord: AppStoreRecord = {
  releases: 28,
  liveApps: 5,
  since: "Nov 2025",
  fastestLaunch: { app: "doomscroll", days: 1 },
  asOf: "Dec 2026",
};

export function appStoreRecordLine(record: AppStoreRecord = appStoreRecord): string {
  const { releases, liveApps, since, fastestLaunch } = record;
  const unit = fastestLaunch.days === 1 ? "day" : "days";
  return `${releases} App Store releases across ${liveApps} live apps since ${since}. ${fastestLaunch.app} went from first build to the store in ${fastestLaunch.days} ${unit}.`;
}
