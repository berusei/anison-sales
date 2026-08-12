import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog, categoryLabels, categoryOrder, getSubject, type Category } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return catalog.subjects.map((subject) => ({ category: subject.category, slug: subject.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }): Promise<Metadata> {
  const { category, slug } = await params;
  const subject = getSubject(slug);
  if (!subject || subject.category !== category) return { title: "資料が見つかりません" };
  const title = `${subject.name} | ${SITE_NAME}`;
  const description = `${title}の各種音楽媒体における売上資料（※2019～2020年時点）`;
  const url = `/${category}/${slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", locale: "ja_JP", url, siteName: SITE_NAME, title, description },
    twitter: { card: "summary", title, description },
  };
}

export default async function SubjectPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const subject = getSubject(slug);
  if (!categoryOrder.includes(category as Category) || !subject || subject.category !== category) notFound();
  return <main className="page-content">
    <nav className="small-breadcrumb"><Link href="/">ホーム</Link><span>›</span><Link href={`/${subject.category}`}>{categoryLabels[subject.category]}</Link><span>›</span>{subject.name}</nav>
    <h1>{subject.name}</h1>
    <p className="lead-text">{subject.subcategory}{subject.year ? ` · ${subject.year}年` : ""}</p>
    {!subject.available && <div className="alert alert-warning">この資料は取得元で公開終了となっており、データを復元できませんでした。参照元リンクのみ掲載しています。</div>}
    <div className="sheet-actions">{subject.googleUrl && <a className="btn btn-primary" href={subject.googleUrl} target="_blank" rel="noreferrer">Google Sheetsで開く</a>}</div>
    {subject.googleUrl && <section className="sheet-panel"><h2>スプレッドシート</h2><iframe title={`${subject.name}のスプレッドシート`} src={subject.googleUrl} loading="lazy" /></section>}
    <section className="related-links"><h2>関連リンク</h2><ul>{subject.googleUrl && <li><a href={subject.googleUrl} target="_blank" rel="noreferrer">元Googleスプレッドシート</a></li>}{subject.sourcePageUrl && <li><a href={subject.sourcePageUrl} target="_blank" rel="noreferrer">Wayback Machineに保存された元記事</a></li>}</ul></section>
  </main>;
}
