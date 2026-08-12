import Link from "next/link";

export function SiteHeader() {
  return (
    <>
      <div className="site-alert" role="status"><span>※このサイトはかつて公開されていた「<a href="https://anisonsinger.blogspot.com/" target="_blank" rel="noopener noreferrer">アニソンCD売り上げデータ保管庫</a>」の非公式復刻版です。情報は閉鎖当時の2019～2020年頃で止まっております。</span></div>
      <header className="simple-header"><Link className="brand" href="/">アニソンCD売り上げデータ保管庫</Link><p>復刻版</p></header>
    </>
  );
}
