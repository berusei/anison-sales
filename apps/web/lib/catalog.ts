import catalogJson from "@/data/catalog.json";

export type Category = "artists" | "works" | "rankings" | "schedules";

export type Subject = {
  id: string;
  slug: string;
  name: string;
  sortKey: string;
  originalName: string;
  category: Category;
  subcategory: string;
  sourceCategory: string;
  year: number | null;
  googleUrl: string | null;
  sourcePageUrl: string | null;
  localFile: string | null;
  available: boolean;
  totalSales: number | null;
};

export const categoryLabels: Record<Category, string> = {
  artists: "アーティスト・グループ別",
  works: "アニメ・ゲーム作品／シリーズ",
  rankings: "ランキング・売上集計",
  schedules: "リリーススケジュール",
};

export const categoryOrder: Category[] = ["artists", "works", "rankings", "schedules"];

export const artistSubcategoryOrder = [
  "声優アーティスト",
  "声優ユニット",
  "声優その他",
  "アニソンアーティスト・作曲家",
  "アニソンユニット・グループ・バンド",
  "アニソンその他",
  "一般アーティスト・歌手",
  "ニコニコ動画歌い手・VOCALOID関連",
  "未分類",
];
export const catalog = catalogJson as { summary: { total: number; available: number; unavailable: number }; subjects: Subject[] };

export function getSubject(slug: string): Subject | undefined {
  return catalog.subjects.find((subject) => subject.slug === slug);
}
