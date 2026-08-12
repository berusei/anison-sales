"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { artistSubcategoryOrder, catalog, type Category } from "@/lib/catalog";

const japaneseCollator = new Intl.Collator("ja", { numeric: true, sensitivity: "base" });
const seasonOrder = ["冬", "春", "夏", "秋"];

function sortSubcategories(labels: string[], category: Category) {
  if (category !== "artists") return labels;
  return labels.sort((a, b) => {
    const aIndex = artistSubcategoryOrder.indexOf(a);
    const bIndex = artistSubcategoryOrder.indexOf(b);
    return (aIndex < 0 ? Number.MAX_SAFE_INTEGER : aIndex) - (bIndex < 0 ? Number.MAX_SAFE_INTEGER : bIndex);
  });
}

function compareByTotalSales(a: (typeof catalog.subjects)[number], b: (typeof catalog.subjects)[number]) {
  if (a.totalSales === null && b.totalSales !== null) return 1;
  if (a.totalSales !== null && b.totalSales === null) return -1;
  return (b.totalSales ?? 0) - (a.totalSales ?? 0) || japaneseCollator.compare(a.sortKey, b.sortKey);
}

function compareEntries(a: (typeof catalog.subjects)[number], b: (typeof catalog.subjects)[number], group: string) {
  if (group !== "季節別アニメ主題歌売上") return compareByTotalSales(a, b);
  const yearDifference = (a.year ?? Number.MAX_SAFE_INTEGER) - (b.year ?? Number.MAX_SAFE_INTEGER);
  if (yearDifference) return yearDifference;
  const aSeason = seasonOrder.findIndex((season) => a.name.includes(`${season}アニメ`));
  const bSeason = seasonOrder.findIndex((season) => b.name.includes(`${season}アニメ`));
  const seasonDifference = (aSeason < 0 ? Number.MAX_SAFE_INTEGER : aSeason) - (bSeason < 0 ? Number.MAX_SAFE_INTEGER : bSeason);
  return seasonDifference || japaneseCollator.compare(a.sortKey, b.sortKey);
}

export function CatalogClient({ category }: { category: Category }) {
  const [query, setQuery] = useState("");
  const [subcategory, setSubcategory] = useState("all");
  const subcategories = useMemo(() => sortSubcategories(Array.from(new Set(catalog.subjects.filter((subject) => subject.category === category).map((subject) => subject.subcategory))), category), [category]);
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("ja");
    return catalog.subjects.filter((subject) => subject.category === category && (subcategory === "all" || subject.subcategory === subcategory) && (!needle || `${subject.name} ${subject.originalName} ${subject.subcategory} ${subject.year ?? ""}`.toLocaleLowerCase("ja").includes(needle)));
  }, [category, query, subcategory]);

  const groups = subcategory === "all" ? subcategories : [subcategory];
  return <>
    <div className="catalog-controls">
      <div className="input-group"><input className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="資料名・分類・年代で検索" aria-label="資料を検索" /><button className="btn btn-outline-secondary" type="button" onClick={() => setQuery("")}>クリア</button></div>
      <div className="category-buttons subcategory-buttons" aria-label="小分類選択"><button className={`btn ${subcategory === "all" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setSubcategory("all")}>すべて</button>{subcategories.map((label) => <button className={`btn ${subcategory === label ? "btn-primary" : "btn-outline-primary"}`} key={label} onClick={() => setSubcategory(label)}>{label}</button>)}</div>
    </div>
    <p className="result-count">{visible.length}件</p>
    {groups.map((group) => {
      const entries = visible.filter((subject) => subject.subcategory === group).sort((a, b) => compareEntries(a, b, group));
      if (entries.length === 0) return null;
      return <section className="catalog-subsection" key={group}><h2>{group} <small>{entries.length}件</small></h2><div className="simple-list">{entries.map((subject) => <Link href={`/${subject.category}/${subject.slug}`} key={subject.id}><strong>{subject.name}</strong><span>{subject.year ? `${subject.year}年 · ` : ""}{subject.available ? "資料を見る ›" : "取得不能・参照情報のみ ›"}</span></Link>)}</div></section>;
    })}
    {visible.length === 0 && <div className="alert alert-secondary">該当する資料がありません。</div>}
  </>;
}
