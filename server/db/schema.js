/**
 * Skema data integrasi (dokumentasi + migrasi reversible).
 *
 * Implementasi saat ini memakai file JSON (server/db/data.json) sebagai datastore
 * agar tidak menambah dependency native (better-sqlite3) yang berisiko gagal build
 * di Windows. Struktur mengikuti skema relasional berikut sehingga dapat dipindah
 * ke SQLite/Postgres tanpa mengubah kode aplikasi (cukup ganti implementasi store).
 *
 * Tabel: marketplace_connections
 *   id            TEXT PRIMARY KEY      -- platform (shopee/tiktokshop/lazada)
 *   store_name    TEXT
 *   status        TEXT                  -- disconnected|connecting|connected|needs_reauth|error|pending_approval
 *   scopes        TEXT (JSON array)
 *   access_token  TEXT (terenkripsi AES-256-GCM)
 *   refresh_token TEXT (terenkripsi AES-256-GCM)
 *   token_expiry  INTEGER (epoch ms)
 *   last_sync_at  INTEGER (epoch ms)
 *   settings      TEXT (JSON: orders/stock/prices/payouts boolean)
 *   created_at    INTEGER
 *   updated_at    INTEGER
 *
 * Tabel: sync_logs
 *   id            TEXT PRIMARY KEY
 *   platform      TEXT
 *   type          TEXT                  -- orders|stock|prices|payouts
 *   result        TEXT                  -- success|partial|failed
 *   message       TEXT
 *   created_at    INTEGER (epoch ms)
 *
 * Tabel: sku_mappings
 *   id            TEXT PRIMARY KEY
 *   platform      TEXT
 *   marketplace_sku TEXT
 *   erp_product_id  TEXT
 *   matched       INTEGER (0/1)
 *
 * Tabel: processed_orders (idempotensi)
 *   id            TEXT PRIMARY KEY      -- `${platform}:${order_id}`
 *   platform      TEXT
 *   order_id      TEXT
 *   created_at    INTEGER
 */

const TABLES = ['marketplace_connections', 'sync_logs', 'sku_mappings', 'processed_orders'];

const emptyState = () => ({
  marketplace_connections: {},
  sync_logs: [],
  sku_mappings: [],
  processed_orders: {},
});

module.exports = { TABLES, emptyState };