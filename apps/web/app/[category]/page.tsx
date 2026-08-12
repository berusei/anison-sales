import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogClient } from "@/components/catalog-client";
import { categoryLabels, categoryOrder, type Category } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return categoryOrder.map((category) => ({ category })); }

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  if (!categoryOrder.includes(category as Category)) return { title: "カテゴリが見つかりません" };
  const title = categoryLabels[category as Category];
  const description = `${title}の売上資料一覧`;
  return {
    title,
    description,
    alternates: { canonical: `/${category}/` },
    openGraph: { type: "website", locale: "ja_JP", url: `/${category}/`, siteName: SITE_NAME, title, description },
    twitter: { card: "summary", title, description },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!categoryOrder.includes(category as Category)) notFound();
  const typedCategory = category as Category;
  return <main className="page-content"><nav className="small-breadcrumb"><Link href="/">ホーム</Link><span>›</span>{categoryLabels[typedCategory]}</nav><h1>{categoryLabels[typedCategory]}</h1><CatalogClient category={typedCategory} /></main>;
}
