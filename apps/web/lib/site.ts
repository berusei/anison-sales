export const SITE_NAME = "アニソンCD売り上げデータ保管庫 復刻版";
export const SITE_DESCRIPTION = "Wayback Machineから復元したアニソン・声優・作品別の売上資料";

const [githubOwner = "", githubRepository = ""] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
const githubPagesUrl = githubOwner && githubRepository
  ? githubRepository === `${githubOwner}.github.io`
    ? `https://${githubOwner}.github.io`
    : `https://${githubOwner}.github.io/${githubRepository}`
  : undefined;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? githubPagesUrl ?? "http://localhost:3000";
