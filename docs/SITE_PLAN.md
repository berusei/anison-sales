# アニソン売上保管庫（仮）サイト設計案

> 暫定版。旧「アニソンCD売り上げデータ保管庫」の公開資料を土台として、新しい検索・閲覧サイトを構築するための設計メモ。

## 1. 目的

- アニソン、声優アーティスト、キャラクター名義などの売上記録を検索・比較できるようにする。
- CD、配信、BD・DVD、ランキング、配信認定など、媒体や集計方法の異なるデータを一元管理する。
- すべての数値について、可能な限り元文書・元シート・元行を追跡できるようにする。
- 旧保管庫の内容をそのまま複製するだけでなく、検索性、出典表示、訂正履歴を備えたデータベースとして再構成する。

## 2. 元資料の調査状況

- `urls.txt`：719行
- `comments/default`：244件を調査対象外とした。
- 調査対象URL：476件
- 文書を検出した元ページ：612件（`.com`／`.jp` の代替Wayback保存版と `.jp` 限定記事を含む）
- 重複整理後のGoogle文書：577件
  - Googleスプレッドシート：574件
  - Googleフォーム：2件
  - Googleドキュメント：1件
- Google以外の文書サービス埋め込みは検出されなかった。
- 旧ブログは時期により `anisonsinger.blogspot.jp` と `anisonsinger.blogspot.com` の両方で保存されている。片方の保存版が不完全な場合があるため、復元時は記事パスをキーに両ドメイン・複数保存日時を横断する。

分類済み一覧は以下を参照する。

- [`document_index.md`](research/document_index.md)
- [`document_index.csv`](../data/recovery/document_index.csv)

## 3. 実データで確認できた種類

代表的なスプレッドシートには、次のデータが混在している。

- CD売上：発売日、最高順位、登場回数、初動枚数、累計枚数、価格
- 配信：配信開始日、最高順位、集計回数、初動DL数、累計DL数
- 週間推移：対象週、先週順位、週間順位、週間枚数、その時点の累計枚数
- アニメ主題歌：曲、アーティスト、関連作品、OP・ED・挿入歌、順位、売上
- 発売予定：発売日、商品種別、アーティスト、タイトル、関連作品
- 配信認定：認定月、認定区分、認定基準、曲、名義、配信開始日
- 独自ランキング：順位、前年順位、ポイント、登場回数、総売上、注記
- キャラクター名義や別名義を分けた補助シート

このため、商品テーブルに `初動売上` や `累計売上` を直接持たせるだけの構造にはしない。商品と、期間・媒体ごとの観測値を分離する。

## 4. データ設計の原則

### 4.1 三層に分ける

1. **マスター層**：アーティスト、作品、楽曲、商品など
2. **観測層**：週間売上、累計DL、順位、認定など
3. **出典層**：元文書、シート、行、取得日時、取り込み履歴など

### 4.2 数値の扱い

- 不明値は `0` ではなく `NULL` とする。
- `約`、`以上`、`未公表`、`圏外`、`-` などは数値とは別の修飾情報として保存する。
- 初動と累計、CDとDL、公式チャートとサイト独自ポイントを混同しない。
- 集計元、集計期間、対象地域を必ず記録する。

### 4.3 出典の扱い

- 正規化後の値から、元スプレッドシートの文書・シート・行へ戻れるようにする。
- 元行はJSONでも保存し、自動変換で情報が欠落しても原文を確認できるようにする。
- データ修正時は上書きだけで済ませず、変更履歴を残す。

## 5. 推奨テーブル構造

### 5.1 アーティスト・名義

```text
artists
- id
- name
- name_kana
- name_en
- artist_type       // singer, voice_actor, unit, composer, character
- description
- created_at
- updated_at
```

```text
artist_members
- group_artist_id
- member_artist_id
- joined_on
- left_on
- note
```

人物、ユニット、キャラクター名義、共同名義を同じ `artists` 系統で扱う。ユニット構成員は `artist_members`、商品への参加は後述の `release_artists` で表現する。

### 5.2 アニメ・ゲーム・シリーズ

```text
works
- id
- title
- title_kana
- work_type         // anime, game, film, ova, tokusatsu, franchise
- parent_work_id
- aired_from
- aired_to
- description
```

`parent_work_id` により、シリーズと派生作品を階層化する。

### 5.3 商品

```text
releases
- id
- title
- release_type
- release_date
- catalog_number
- label_id
- price_yen
- territory
- status
- description
```

想定する `release_type`：

```text
single_cd
album_cd
mini_album
character_song
soundtrack
live_bd
live_dvd
anime_bd
anime_dvd
digital_single
digital_album
other
```

CD版と配信版など、集計単位は別だが同じ作品としてまとめたい商品にはグループを使用する。

```text
release_groups
- id
- title

release_group_members
- release_group_id
- release_id
```

### 5.4 商品参加名義

```text
release_artists
- release_id
- artist_id
- role              // primary, featured, character, composer, lyricist, performer
- display_order
```

### 5.5 楽曲

```text
tracks
- id
- title
- duration_seconds
- isrc
```

```text
release_tracks
- release_id
- track_id
- disc_number
- track_number
```

```text
track_artists
- track_id
- artist_id
- role
```

### 5.6 タイアップ

```text
tie_ins
- id
- track_id
- release_id
- work_id
- tie_in_type       // OP, ED, IN, TM, image_song
- season_number
- note
```

### 5.7 チャートと集計期間

```text
chart_sources
- id
- name
- territory
- metric_definition
- official_url
```

```text
charts
- id
- chart_source_id
- name
- medium_type
- frequency
```

```text
chart_periods
- id
- period_type       // daily, weekly, monthly, yearly, cumulative
- start_date
- end_date
- label
```

### 5.8 売上・順位の観測値

```text
chart_observations
- id
- release_id
- track_id
- chart_id
- chart_period_id
- metric_type       // physical_units, digital_downloads, stream_count, estimated_sales_yen, ranking_points
- value
- value_qualifier   // exact, estimated, at_least, not_published 等
- rank
- previous_rank
- peak_rank
- charted_periods
- is_initial
- is_cumulative
- observed_at
- note
- source_row_id
```

売上は商品の固定属性ではなく、媒体・期間・集計元ごとの観測値として保存する。

### 5.9 配信・出荷認定

```text
certification_levels
- id
- authority
- medium_type
- name
- threshold
- valid_from
- valid_to
```

```text
certifications
- id
- track_id
- release_id
- certification_level_id
- certified_month
- announced_at
- source_row_id
```

### 5.10 独自ランキング

```text
ranking_sets
- id
- title
- ranking_type
- period_start
- period_end
- methodology
- source_document_id
```

```text
ranking_entries
- ranking_set_id
- artist_id
- release_id
- rank
- previous_rank
- points
- note
```

サイト独自ポイントは実売数と同じテーブル・指標として扱わない。

### 5.11 出典と取り込み履歴

出典層は「取り込めたデータ」だけでなく、「何を入力にして、どの変換規則を通し、どの検証に合格したか」を記録する。公開データから元シートの行へ戻れることを必須条件とする。

```text
source_documents
- id
- title
- original_url
- archive_url
- document_type
- storage_path
- fetched_at
- content_hash
- access_status
- metadata_json
- created_at
- updated_at
```

```text
source_sheets
- id
- source_document_id
- gid
- sheet_name
- category
- header_row_number
- row_count
- column_count
- content_hash
- schema_hint_json
```

```text
import_runs
- id
- started_at
- completed_at
- importer_version
- source_snapshot_at
- status             // running, validating, needs_review, approved, failed, published
- summary_json
- approved_by
- approved_at
```

```text
source_rows
- id
- source_sheet_id
- import_run_id
- source_row_number
- source_cell_range
- raw_data_json
- content_hash
- parse_status       // pending, parsed, warning, rejected
- parse_error
- created_at
```

同じ元行から商品と観測値など複数のレコードが作られるため、変換結果との対応を別テーブルで保持する。

```text
record_lineage
- id
- source_row_id
- import_run_id
- target_table
- target_record_id
- mapping_rule
- transformed_data_json
- created_at
```

`target_table` と `target_record_id` は汎用的な追跡用であり、DBの外部キーだけには頼らない。取り込みプログラムと定期整合性検査で、参照先レコードの存在を確認する。主要テーブルには検索しやすいよう `source_row_id` も直接持たせる。

検証で見つかった問題と人の判断を残す。

```text
import_issues
- id
- import_run_id
- source_row_id
- issue_code
- severity            // info, warning, error
- field_name
- detected_value_json
- message
- status              // open, accepted, corrected, ignored
- resolution_note
- resolved_by
- resolved_at
```

### 5.12 E-R図

主要なエンティティの関係は次のとおり。`||` は1件、`o|` は0または1件、`o{` は0件以上を表す。

![アニソン売上保管庫のE-R図](assets/database-er-diagram.svg)

> 上の画像を直接開く場合：[`assets/database-er-diagram.svg`](assets/database-er-diagram.svg)

以下のMermaidソースは、対応ビューアで編集・再生成するために残す。Mermaid非対応のMarkdownビューアでは上のSVG画像を参照する。

```mermaid
erDiagram
    ARTISTS ||--o{ ARTIST_MEMBERS : "group/member"
    ARTISTS ||--o{ RELEASE_ARTISTS : participates
    RELEASES ||--o{ RELEASE_ARTISTS : has
    RELEASE_GROUPS ||--o{ RELEASE_GROUP_MEMBERS : groups
    RELEASES ||--o{ RELEASE_GROUP_MEMBERS : belongs_to

    RELEASES ||--o{ RELEASE_TRACKS : contains
    TRACKS ||--o{ RELEASE_TRACKS : included_in
    TRACKS ||--o{ TRACK_ARTISTS : credited_to
    ARTISTS ||--o{ TRACK_ARTISTS : performs

    WORKS o|--o{ WORKS : parent_of
    WORKS ||--o{ TIE_INS : has
    TRACKS o|--o{ TIE_INS : used_as
    RELEASES o|--o{ TIE_INS : associated_with

    CHART_SOURCES ||--o{ CHARTS : publishes
    CHARTS ||--o{ CHART_OBSERVATIONS : measures
    CHART_PERIODS ||--o{ CHART_OBSERVATIONS : covers
    RELEASES o|--o{ CHART_OBSERVATIONS : release_result
    TRACKS o|--o{ CHART_OBSERVATIONS : track_result

    CERTIFICATION_LEVELS ||--o{ CERTIFICATIONS : defines
    RELEASES o|--o{ CERTIFICATIONS : release_award
    TRACKS o|--o{ CERTIFICATIONS : track_award

    SOURCE_DOCUMENTS ||--o{ SOURCE_SHEETS : contains
    SOURCE_SHEETS ||--o{ SOURCE_ROWS : contains
    IMPORT_RUNS ||--o{ SOURCE_ROWS : imports
    SOURCE_ROWS ||--o{ RECORD_LINEAGE : produces
    IMPORT_RUNS ||--o{ IMPORT_ISSUES : detects
    SOURCE_ROWS o|--o{ IMPORT_ISSUES : concerns
```

図を層ごとに単純化すると、データの流れは次のようになる。

```text
出典層                 マスター層                  観測層
source_documents  →    artists                →  chart_observations
source_sheets          works                     certifications
source_rows            releases                  ranking_entries
import_runs            tracks
      └──────── record_lineage ────────────────┘
```

### 5.13 主キー・制約・索引

- 主キーは原則UUIDとし、外部公開用のURLには別途一意な `slug` を持たせる。
- 中間テーブルには複合一意制約を設定する。例：`release_tracks (release_id, disc_number, track_number)`。
- `chart_observations` と `certifications` は、`release_id` または `track_id` の少なくとも一方を必須とする `CHECK` 制約を置く。
- 売上、順位、価格、認定基準値には負数を許可しない。順位の `0` は欠損値として使わず `NULL` にする。
- 日次・週次など期間のあるデータでは `start_date <= end_date` を保証する。
- 元資料の同じ行を同じ取り込みバッチで重複処理しないよう、`source_rows (source_sheet_id, import_run_id, source_row_number)` を一意にする。
- 冪等な再取り込みのため、文書・シート・行に `content_hash` を保存する。
- 検索用にアーティスト名、作品名、商品名へ `pg_trgm` のGIN索引を設定する。
- 一覧表示用に `chart_observations (chart_id, chart_period_id, metric_type, value)`、出典追跡用に各外部キーへ索引を設定する。

### 5.14 取り込みと自動検証

取り込みは直接公開テーブルへ流し込まず、次の段階を踏む。

```text
原本取得
  ↓ ファイルハッシュ・シート一覧を記録
raw取り込み
  ↓ source_rowsへ元行を無加工で保存
構造判定
  ↓ 見出し、列型、データ種別、注記を解析
正規化
  ↓ マスター候補と観測値をステージング領域へ生成
自動検証
  ↓ 件数・合計・欠損・重複・型・参照整合性を照合
要確認
  ↓ import_issuesのerror/warningだけを確認
承認・公開
  ↓ 合格したimport_runをトランザクションで反映
```

自動検証では最低限、次を確認する。

| 検証 | 確認内容 | 公開条件 |
|---|---|---|
| 行数保存 | 入力行が取込済み・空行・除外行のいずれかに分類されている | 未分類0件 |
| 値保存 | 元の数値と正規化後の数値を列単位で比較する | 不一致0件、または承認済み |
| 型 | 日付、整数、順位、金額として解釈できるか | error 0件 |
| 範囲 | 負の売上、不正な日付、異常な順位などを検知する | error 0件 |
| 重複 | 同一商品・同一期間・同一チャートの重複候補を検知する | 未解決error 0件 |
| 参照整合性 | 商品、楽曲、チャート、出典が実在するか | 孤立レコード0件 |
| 出典追跡 | 公開レコードから元行へ戻れるか | 追跡不能0件 |
| 再実行 | 同じ原本を再取込して結果が増殖しないか | 差分0件 |

人が全行を確認する代わりに、全件への機械検証とリスクベースの抜き取り確認を行う。初回の列形式、変換規則を変更した形式、警告がある行は重点的に確認し、安定した形式はランダムサンプルに絞る。判断結果は `import_issues` と変換規則へ戻し、同種のシートで再利用する。

### 5.15 公開・訂正・再取り込み

- 公開画面は `status = published` の取り込み結果だけを参照する。
- 新しい取り込みは既存公開データを直接上書きせず、検証完了後に一括で切り替える。
- 元資料の変更は `content_hash` の差分で検知し、変化したシート・行だけを再処理する。
- 表記揺れの統合や誤変換の訂正は履歴を残し、元データそのものは書き換えない。
- 取り込み失敗時は公開中の版を維持し、途中状態をサイトへ見せない。
- DBバックアップとは別に原本ファイルをStorageへ保存し、再構築可能な状態を保つ。

## 6. 公開サイトマップ

```text
アニソン売上保管庫
│
├─ ホーム
│
├─ 売上ランキング
│  ├─ CDシングル
│  ├─ CDアルバム
│  ├─ 配信ダウンロード
│  ├─ 映像作品（BD・DVD）
│  ├─ 週間ランキング
│  ├─ 年間ランキング
│  └─ 歴代ランキング
│
├─ アーティスト
│  ├─ 歌手
│  ├─ 声優アーティスト
│  ├─ ユニット
│  ├─ キャラクター名義
│  └─ 作曲家・クリエイター
│
├─ 作品・シリーズ
│  ├─ アニメ
│  ├─ ゲーム
│  ├─ 特撮
│  ├─ キャラクタープロジェクト
│  └─ シリーズ・フランチャイズ
│
├─ 商品・楽曲
│  ├─ CD
│  ├─ 配信
│  ├─ 楽曲
│  └─ BD・DVD
│
├─ アニメ主題歌
│  ├─ 放送年
│  ├─ 春・夏・秋・冬
│  ├─ OP
│  ├─ ED
│  └─ 挿入歌
│
├─ 発売スケジュール
│  ├─ 今月
│  ├─ 来月
│  ├─ 年・四半期
│  └─ 過去の発売記録
│
├─ 配信認定
│  ├─ アニソンアーティスト
│  ├─ 声優
│  ├─ キャラクター
│  └─ 認定区分
│
├─ データを探す
│  ├─ 横断検索
│  ├─ 詳細絞り込み
│  └─ データ比較
│
├─ 特集・統計
│  ├─ 年代別売上推移
│  ├─ アーティスト比較
│  ├─ 作品別総売上
│  ├─ レーベル別集計
│  └─ 歴代記録
│
└─ このサイトについて
   ├─ サイト概要
   ├─ データの見方
   ├─ 集計ルール
   ├─ 出典一覧
   ├─ 更新履歴
   ├─ 訂正依頼
   └─ 旧保管庫について
```

## 7. 主要ページ

### 7.1 ホーム `/`

- 横断検索
- 最新データ更新
- 今週または最新のランキング
- CD・配信・映像・認定への導線
- 新着商品と発売予定
- 注目アーティスト・作品

### 7.2 アーティスト `/artists/[slug]`

- 基本情報と関連名義
- CD、配信、映像の売上サマリー
- シングル・アルバム・配信・映像商品一覧
- 売上推移グラフ
- タイアップ作品
- 出典と更新履歴

### 7.3 作品・シリーズ `/works/[slug]`

- 基本情報とシリーズ階層
- OP、ED、挿入歌
- 関連CD、配信、映像商品
- 商品別売上とシリーズ累計
- 出典

### 7.4 商品 `/releases/[slug]`

- 商品種別、発売日、価格、品番
- アーティスト・参加名義
- 収録曲とタイアップ
- 初動、累計、最高順位、登場回数
- 週間売上推移
- 配信実績と認定
- 出典

### 7.5 ランキング `/rankings/...`

以下で絞り込めるようにする。

- 集計期間
- CD、配信、映像
- シングル、アルバム
- 初動、累計
- 歌手、声優、キャラクター
- アニメ放送期
- 作品、レーベル

### 7.6 アニメ主題歌 `/anime-songs/[year]/[season]`

- 放送期ごとの全体ランキング
- CD売上と配信DL
- OP、ED、挿入歌
- 曲、アーティスト、作品を並べた比較表

### 7.7 発売スケジュール `/releases/calendar`

- 月別カレンダーと一覧表示
- CD、配信、BD・DVDの絞り込み
- 発売予定、発売済み、延期、中止、日付不明の状態管理

### 7.8 横断検索 `/search`

- アーティスト
- キャラクター名義
- 商品
- 楽曲
- アニメ・ゲーム
- シリーズ
- レーベル

表記揺れや一般的な略称も検索対象にする。

### 7.9 比較 `/compare/...`

- アーティスト比較
- 商品比較
- CD累計、配信累計、最大初動、最高順位、認定数など
- 集計条件が異なる数値には警告を表示する。

### 7.10 出典 `/sources/[id]`

- 元Bloggerページ
- Internet Archive保存ページ
- Google文書URL
- シート名と `gid`
- 取得日時、取り込み行数、最終確認日時
- 修正履歴

### 7.11 訂正依頼 `/corrections/new`

- 対象データ
- 現在値
- 修正候補
- 根拠URL
- 補足
- 連絡先（任意）

投稿内容は管理者確認後に反映する。

## 8. 管理画面

```text
/admin
├─ ダッシュボード
├─ インポート管理
│  ├─ 文書一覧
│  ├─ シート一覧
│  ├─ 未解析行
│  └─ 取り込み履歴
├─ データ編集
│  ├─ アーティスト
│  ├─ 作品
│  ├─ 商品
│  ├─ 売上
│  └─ 認定
├─ 名寄せ
│  ├─ 重複候補
│  ├─ 表記揺れ
│  └─ 関連付け
├─ 訂正依頼
├─ 公開待ち
└─ 変更履歴
```

取り込みデータは次の状態を経て公開する。

```text
原本取得 → 自動変換 → 要確認 → 承認 → 公開
```

## 9. 技術選定

| 領域 | 暫定採用 |
|---|---|
| Webアプリ | Next.js App Router + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| データベース | PostgreSQL |
| DBホスティング | Supabase |
| ORM | Drizzle ORM |
| スクレイピング・ETL | Python |
| 認証 | Supabase Auth |
| 原本ファイル保存 | Supabase Storage |
| 検索 | PostgreSQL全文検索・`pg_trgm` |
| 将来の検索強化 | Meilisearch等を検討 |
| グラフ | Apache ECharts |
| 単体・結合テスト | Vitest |
| E2Eテスト | Playwright |
| CI | GitHub Actions |
| Webホスティング | Vercel |

### 構成

```text
Google Sheets / Internet Archive
              ↓
       原本をStorageへ保存
              ↓
 Python importer（raw・構造判定）
              ↓
 PostgreSQL staging / source_rows
              ↓
      自動検証・要確認一覧
              ↓ 承認
 PostgreSQL public tables
              ↓
           Next.js
```

アプリケーションからDBへの接続は用途別に分ける。

- 公開サイト：公開済みデータの読み取りのみ。
- 管理画面：要確認項目の確認、承認、訂正を行う。
- importer：原本・raw行・ステージング結果を書き込む。
- publish処理：検証済みバッチだけを公開テーブルへ反映する。

SupabaseではRow Level Securityを有効にし、匿名利用者には公開用ビューの `SELECT` だけを許可する。サービスロールキーはPython importerとサーバー側のpublish処理だけで使用し、ブラウザへ渡さない。

## 10. MVP

最初の公開範囲は次に絞る。

```text
/
├─ /artists
│  └─ /artists/[slug]
├─ /works
│  └─ /works/[slug]
├─ /releases
│  └─ /releases/[slug]
├─ /rankings
│  ├─ /rankings/physical
│  └─ /rankings/downloads
├─ /anime-songs/[year]/[season]
├─ /search
├─ /sources
├─ /about
└─ /admin
```

### MVPで扱うデータ

1. アーティスト、作品、商品、タイアップ
2. CDの初動、累計、最高順位
3. 配信の初動、累計DL数
4. 元文書・シート・行への出典
5. アーティストページと作品ページ
6. 横断検索と売上順ソート
7. 元行保存、取り込み履歴、変換後レコードの来歴
8. 件数・型・重複・参照整合性・出典追跡の自動検証
9. 要確認項目の一覧と取り込みバッチの承認・公開

### MVP後に追加するもの

- 週次売上推移
- 映像商品の詳細集計
- 配信認定
- 発売カレンダー
- アーティスト・商品の比較
- 独自ランキング
- 特集・統計ページ
- レーベル別集計

## 11. 今後決める事項

- サイト名、ドメイン、ロゴ
- 旧保管庫との関係をどう表記するか
- データの転載・引用・出典表示方針
- 最新データの取得元と更新頻度
- 自動取り込みと人手確認の境界
- 同一商品、別形態、再発売、配信版の同一性ルール
- アーティスト、キャラクター、ユニットの名寄せルール
- 売上の推定値・下限値・欠損値の表示方法
- 訂正依頼と編集権限の運用
