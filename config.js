/* =========================================================
   Rhodes Island Channel — 云端配置文件
   填写你在 Supabase (Project Settings -> API) 获取的 URL 和 anon key 后，
   网页会自动从「本地单机模式」切换为「多人实时云端同步模式」。
   ========================================================= */

window.RHODES_CONFIG = {
  // 例如: "https://abcdefghijk.supabase.co"
  SUPABASE_URL: "https://zxesujypskqzjissdmsy.supabase.co",

  // Supabase Publishable Key (公开前端密钥)
  SUPABASE_ANON_KEY: "sb_publishable_igwg-LE1btXZpSbwPhCphA_V4QmQTtV",

  // Supabase Storage 图片存储桶名称（与 supabase_schema.sql 中保持一致）
  STORAGE_BUCKET: "channel-images",

  // 发帖冷却时间（秒），防止群友刷屏
  POST_COOLDOWN_SECONDS: 10
};
