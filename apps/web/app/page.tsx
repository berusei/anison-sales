import Link from "next/link";
import { catalog, categoryLabels, categoryOrder } from "@/lib/catalog";

export default function Home() {
  return (
    <main className="page-content home-page">
      <article className="blog-post">
        <h1>データ一覧</h1>
        <div className="subject-index category-index">
          {categoryOrder.map((category) => {
            const count = catalog.subjects.filter((subject) => subject.category === category).length;
            return <Link href={`/${category}`} key={category}><strong>{categoryLabels[category]}</strong><span>{count}件 ›</span></Link>;
          })}
        </div>
      </article>
    </main>
  );
}
