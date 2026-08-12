"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { catalog, categoryLabels, categoryOrder } from "@/lib/catalog";

const formatter = new Intl.NumberFormat("ja-JP");

export function SideMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  return (
    <>
      <div className="mobile-menu-bar">
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="side-menu"
          onClick={() => setOpen(!open)}
        >
          <span className="hamburger" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>メニュー</span>
        </button>
      </div>
      {open && (
        <button
          className="menu-backdrop"
          aria-label="メニューを閉じる"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`side-menu ${open ? "is-open" : ""}`} id="side-menu">
        <nav className="side-primary" aria-label="サイドメニュー">
          <Link href="/" onClick={() => setOpen(false)}>
            トップへ戻る
          </Link>
          <Link href="/" onClick={() => setOpen(false)}>
            アーティスト・グループ別
          </Link>
          <Link href="/" onClick={() => setOpen(false)}>
            アニメ・ゲーム作品／シリーズ
          </Link>
          <Link href="/" onClick={() => setOpen(false)}>
            ランキング・売上集計
          </Link>
          <Link href="/" onClick={() => setOpen(false)}>
            リリーススケジュール
          </Link>
        </nav>
      </aside>
    </>
  );
}
