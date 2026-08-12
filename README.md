# アニソン売上倉庫復刻版

旧「アニソンCD売り上げデータ保管庫」の資料を、Wayback Machineと復元済みスプレッドシートから再公開する静的サイトです。全550資料（Excel復元済み549件、取得不能1件）を掲載しています。

## 技術構成

- Next.js 16（App Router / Static Export）
- React 19 / TypeScript
- Bootstrap 5 + 最小限の独自CSS
- GitHub Pages / GitHub Actions
- データベース、APIサーバー、環境変数は不使用

各資料ページには公開Googleスプレッドシートを埋め込み、復元したXLSXをダウンロード用に配置しています。ブラウザはXLSXをそのまま安定して表示できないため、画面内表示にはGoogle Sheets版を使用しています。

## 開発

Node.js 24とnpm 11で動作確認しています。

```bash
npm install
npm run dev
```

通常は `http://localhost:3000` を開きます。保存した変更は開発サーバーへ自動反映されます。

```bash
npm run typecheck
npm run build
```

静的ファイルは `apps/web/out/` に生成されます。

復元マニフェストを更新した場合は、次のコマンドで公開用一覧とExcelを再生成します。

```bash
python3 -m pip install -r scripts/requirements.txt
python3 scripts/export_static_catalog.py
```

## GitHub Pagesへの公開

`main` ブランチへpushすると `.github/workflows/deploy-pages.yml` がビルドと公開を実行します。GitHubリポジトリの Settings → Pages → Source は「GitHub Actions」を選択してください。

リポジトリ名に応じた `basePath` はGitHub Actions上で自動設定されるため、プロジェクトサイト形式のURLでもそのまま動作します。

## 主なディレクトリ

```text
apps/web/app/          ページと共通CSS
apps/web/components/   一覧検索とヘッダー
apps/web/lib/          公開中の資料メタデータ
apps/web/public/files/ ダウンロード用Excel
spreadsheet_xlsx/      復元済み原本
data/recovery/         Wayback調査・文書発見の生成物
data/artist_classifications.json  アーティスト分類の編集データ
docs/                  過去の設計・調査資料
```

アーティスト分類は `data/artist_classifications.json` の手動分類を正としています。声優アーティスト・声優ユニット・アニソンアーティスト／作曲家・アニソンユニット／グループ／バンドなどに分け、指定されていない資料は「未分類」として扱います。
