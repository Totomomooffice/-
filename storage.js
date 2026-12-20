/* =========================================================
   Rhodes Island Channel — Dual-Mode Persistence Layer
   - Cloud Mode: Supabase (Postgres + Storage + Realtime + RPC)
   - Local Fallback: IndexedDB + localStorage (when config.js is empty)
   ========================================================= */

(function (global) {
  const DB_NAME = "RhodesIslandChannelDB";
  const DB_VERSION = 1;
  const STORE_KV = "kv_store";
  const KEY_POSTS = "posts";
  const KEY_PRIVATE_POSTS = "private_posts";
  const KEY_PROFILE = "profile";
  const FALLBACK_POSTS_KEY = "ri_channel_posts_v1";
  const FALLBACK_PRIVATE_KEY = "ri_channel_private_posts_v1";
  const FALLBACK_PROFILE_KEY = "ri_channel_profile_v1";
  const HAKIMI_MIGRATION_KEY = "ri_channel_hakimi_post_v1";
  const CLIENT_ID_KEY = "ri_channel_client_id_v1";
  const LIKED_IDS_KEY = "ri_channel_liked_ids_v1";

  let dbPromise = null;
  let supabaseClient = null;
  let cloudReady = false;

  /* ---- Client Identity & Per-User Likes ---- */
  function getClientId() {
    try {
      let id = localStorage.getItem(CLIENT_ID_KEY);
      if (!id) {
        id = "cli-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(CLIENT_ID_KEY, id);
      }
      return id;
    } catch (_err) {
      return "cli-ephemeral";
    }
  }

  function getLikedSet() {
    try {
      const raw = localStorage.getItem(LIKED_IDS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch (_err) {
      // ignore
    }
    return new Set();
  }

  function saveLikedSet(set) {
    try {
      localStorage.setItem(LIKED_IDS_KEY, JSON.stringify(Array.from(set)));
    } catch (_err) {
      // ignore
    }
  }

  function setPostLikedLocal(postId, liked) {
    const set = getLikedSet();
    if (liked) set.add(postId);
    else set.delete(postId);
    saveLikedSet(set);
  }

  /* ---- Supabase Client Initialization ---- */
  function initCloudClient() {
    if (supabaseClient) return supabaseClient;
    const cfg = global.RHODES_CONFIG || {};
    const url = (cfg.SUPABASE_URL || "").trim();
    const key = (cfg.SUPABASE_ANON_KEY || "").trim();
    if (url && key && global.supabase && typeof global.supabase.createClient === "function") {
      try {
        supabaseClient = global.supabase.createClient(url, key);
        cloudReady = true;
      } catch (_err) {
        supabaseClient = null;
        cloudReady = false;
      }
    }
    return supabaseClient;
  }

  function isCloudEnabled() {
    initCloudClient();
    return cloudReady && !!supabaseClient;
  }

  /* ---- IndexedDB Helpers ---- */
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!("indexedDB" in window)) {
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_KV)) {
            db.createObjectStore(STORE_KV);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_err) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function idbGet(key) {
    const db = await openDB();
    if (!db) return undefined;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_KV, "readonly");
        const req = tx.objectStore(STORE_KV).get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      } catch (_err) {
        resolve(undefined);
      }
    });
  }

  async function idbSet(key, value) {
    const db = await openDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_KV, "readwrite");
        tx.objectStore(STORE_KV).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_err) {
        resolve(false);
      }
    });
  }

  /* ---- Local Private Posts (never uploaded to public cloud) ---- */
  async function loadPrivatePosts() {
    const fromIdb = await idbGet(KEY_PRIVATE_POSTS);
    if (Array.isArray(fromIdb)) return fromIdb;
    try {
      const raw = localStorage.getItem(FALLBACK_PRIVATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_err) {
      // ignore
    }
    return [];
  }

  async function savePrivatePosts(privatePosts) {
    const ok = await idbSet(KEY_PRIVATE_POSTS, privatePosts);
    if (!ok) {
      try {
        localStorage.setItem(FALLBACK_PRIVATE_KEY, JSON.stringify(privatePosts));
      } catch (_err) {
        // ignore
      }
    }
  }

  /* ---- Row <-> Post Model Converters ---- */
  function rowToPost(row) {
    const myId = getClientId();
    const likedSet = getLikedSet();
    return {
      id: row.id,
      type: row.type || "Pic.",
      author: row.author || { name: "博士", avatar: global.RHODES_DATA.OPERATORS.doctor.avatar },
      ownerToken: row.owner_token || "",
      isMine: !!row.owner_token && row.owner_token === myId,
      isPrivate: false,
      images: Array.isArray(row.images) ? row.images : [],
      coverTitle: row.cover_title || "",
      trackTitle: row.track_title || "",
      trackArtist: row.track_artist || "",
      caption: row.caption || "",
      createdAt: Number(row.created_at) || Date.now(),
      likedByUser: likedSet.has(row.id),
      likesCount: Number(row.likes_count) || 0,
      likedByNames: Array.isArray(row.liked_by_names) ? row.liked_by_names : [],
      comments: Array.isArray(row.comments) ? row.comments : []
    };
  }

  function postToRow(post) {
    return {
      id: post.id,
      type: post.type || "Pic.",
      author: post.author,
      owner_token: post.ownerToken || getClientId(),
      images: Array.isArray(post.images) ? post.images : [],
      cover_title: post.coverTitle || "",
      track_title: post.trackTitle || "",
      track_artist: post.trackArtist || "",
      caption: post.caption || "",
      created_at: Number(post.createdAt) || Date.now(),
      likes_count: Number(post.likesCount) || 0,
      liked_by_names: Array.isArray(post.likedByNames) ? post.likedByNames : [],
      comments: Array.isArray(post.comments) ? post.comments : []
    };
  }

  /* ---- Image Upload to Supabase Storage ---- */
  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(",");
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), mime };
  }

  async function uploadImageIfNeeded(src, folder = "posts") {
    if (!isCloudEnabled()) return src;
    // Skip URLs that are already hosted or lightweight inline SVG presets
    if (!src || !src.startsWith("data:image/") || src.startsWith("data:image/svg+xml")) {
      return src;
    }
    try {
      const bucket = (global.RHODES_CONFIG && global.RHODES_CONFIG.STORAGE_BUCKET) || "channel-images";
      const { blob, mime } = dataUrlToBlob(src);
      const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabaseClient.storage.from(bucket).upload(filePath, blob, {
        contentType: mime,
        upsert: false
      });
      if (error) return src;
      const { data } = supabaseClient.storage.from(bucket).getPublicUrl(filePath);
      return data?.publicUrl || src;
    } catch (_err) {
      return src;
    }
  }

  /* ---- Local Mode Migration Helper ---- */
  async function ensureHakimiPost(posts) {
    try {
      if (localStorage.getItem(HAKIMI_MIGRATION_KEY)) return posts;
      const alreadyExists = posts.some((p) => p.id === "post-hakimi-launch");
      if (!alreadyExists) {
        const presets = global.RHODES_DATA.createPresetPosts();
        const hakimiPost = presets.find((p) => p.id === "post-hakimi-launch");
        if (hakimiPost) {
          posts.unshift(hakimiPost);
          await saveLocalPosts(posts);
        }
      }
      localStorage.setItem(HAKIMI_MIGRATION_KEY, "1");
    } catch (_err) {
      // ignore
    }
    return posts;
  }

  async function saveLocalPosts(posts) {
    const ok = await idbSet(KEY_POSTS, posts);
    if (!ok) {
      try {
        localStorage.setItem(FALLBACK_POSTS_KEY, JSON.stringify(posts));
      } catch (_err) {
        // ignore
      }
    }
  }

  /* ---- Unified CRUD API ---- */
  async function loadPosts() {
    if (isCloudEnabled()) {
      const [cloudRes, privatePosts] = await Promise.all([
        supabaseClient.from("posts").select("*").order("created_at", { ascending: false }).limit(200),
        loadPrivatePosts()
      ]);

      if (!cloudRes.error && Array.isArray(cloudRes.data)) {
        let cloudPosts = cloudRes.data.map(rowToPost);

        // If the cloud table is completely empty on first launch, seed presets once
        if (cloudPosts.length === 0) {
          const presets = global.RHODES_DATA.createPresetPosts().map((p) => ({
            ...p,
            ownerToken: p.id === "post-hakimi-launch" ? "system-hakimi" : "system-preset"
          }));
          const rows = presets.map(postToRow);
          const seedRes = await supabaseClient.from("posts").upsert(rows, { onConflict: "id" });
          if (!seedRes.error) {
            cloudPosts = rows.map(rowToPost);
          }
        }

        const merged = [...privatePosts, ...cloudPosts].sort((a, b) => b.createdAt - a.createdAt);
        return merged;
      }
    }

    // Local mode fallback
    const fromIdb = await idbGet(KEY_POSTS);
    if (Array.isArray(fromIdb) && fromIdb.length > 0) {
      return ensureHakimiPost(fromIdb);
    }
    try {
      const raw = localStorage.getItem(FALLBACK_POSTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return ensureHakimiPost(parsed);
        }
      }
    } catch (_err) {
      // ignore
    }
    const presets = global.RHODES_DATA.createPresetPosts();
    await saveLocalPosts(presets);
    try {
      localStorage.setItem(HAKIMI_MIGRATION_KEY, "1");
    } catch (_err) {
      // ignore
    }
    return presets;
  }

  async function savePosts(posts) {
    if (isCloudEnabled()) {
      const priv = posts.filter((p) => p.isPrivate);
      await savePrivatePosts(priv);
      return;
    }
    await saveLocalPosts(posts);
  }

  async function createPost(post, allPosts) {
    post.ownerToken = getClientId();

    if (post.isPrivate) {
      if (isCloudEnabled()) {
        const priv = allPosts.filter((p) => p.isPrivate);
        await savePrivatePosts(priv);
      } else {
        await saveLocalPosts(allPosts);
      }
      return { ok: true, post };
    }

    if (isCloudEnabled()) {
      // Upload user images & custom avatar to Supabase Storage
      if (Array.isArray(post.images) && post.images.length > 0) {
        post.images = await Promise.all(post.images.map((img) => uploadImageIfNeeded(img, "posts")));
      }
      if (post.author && post.author.avatar) {
        post.author = {
          ...post.author,
          avatar: await uploadImageIfNeeded(post.author.avatar, "avatars")
        };
      }

      const { error } = await supabaseClient.from("posts").insert(postToRow(post));
      if (error) {
        return { ok: false, error: error.message || "云端发布失败" };
      }
      return { ok: true, post };
    }

    await saveLocalPosts(allPosts);
    return { ok: true, post };
  }

  async function updatePost(post, allPosts) {
    if (post.isPrivate) {
      if (isCloudEnabled()) {
        await savePrivatePosts(allPosts.filter((p) => p.isPrivate));
      } else {
        await saveLocalPosts(allPosts);
      }
      return { ok: true };
    }

    if (isCloudEnabled()) {
      const { error } = await supabaseClient
        .from("posts")
        .update({
          likes_count: Number(post.likesCount) || 0,
          liked_by_names: Array.isArray(post.likedByNames) ? post.likedByNames : [],
          comments: Array.isArray(post.comments) ? post.comments : []
        })
        .eq("id", post.id);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }

    await saveLocalPosts(allPosts);
    return { ok: true };
  }

  async function deletePost(post, allPosts, adminPasscode = "") {
    if (post.isPrivate || !isCloudEnabled()) {
      const remaining = allPosts.filter((p) => p.id !== post.id);
      if (isCloudEnabled()) {
        await savePrivatePosts(remaining.filter((p) => p.isPrivate));
      } else {
        await saveLocalPosts(remaining);
      }
      return { ok: true };
    }

    // Cloud mode: call secure Postgres RPC (admin or owner)
    if (adminPasscode) {
      const { data, error } = await supabaseClient.rpc("admin_delete_post", {
        p_post_id: post.id,
        p_passcode: adminPasscode
      });
      if (error || !data) {
        return { ok: false, error: error?.message || "管理员密码无效或动态不存在" };
      }
      return { ok: true };
    }

    const { data, error } = await supabaseClient.rpc("owner_delete_post", {
      p_post_id: post.id,
      p_owner_token: getClientId()
    });
    if (error || !data) {
      return { ok: false, error: error?.message || "只能删除自己发布的动态（或开启管理员模式）" };
    }
    return { ok: true };
  }

  async function verifyAdminPasscode(passcode) {
    if (!isCloudEnabled()) {
      return { ok: true, local: true };
    }
    const { data, error } = await supabaseClient.rpc("verify_admin_passcode", {
      p_passcode: passcode
    });
    if (error) return { ok: false, error: error.message };
    return { ok: !!data };
  }

  /* ---- Realtime Subscription ---- */
  function subscribeRealtime(handlers) {
    if (!isCloudEnabled()) return () => {};
    const channel = supabaseClient
      .channel("rhodes-posts-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            handlers.onInsert?.(rowToPost(payload.new));
          } else if (payload.eventType === "UPDATE" && payload.new) {
            handlers.onUpdate?.(rowToPost(payload.new));
          } else if (payload.eventType === "DELETE" && payload.old) {
            handlers.onDelete?.(payload.old.id);
          }
        }
      )
      .subscribe();

    return () => {
      try {
        supabaseClient.removeChannel(channel);
      } catch (_err) {
        // ignore
      }
    };
  }

  /* ---- Profile & Backup ---- */
  async function loadProfile() {
    const defaultProfile = {
      name: global.RHODES_DATA.OPERATORS.doctor.name,
      avatar: global.RHODES_DATA.OPERATORS.doctor.avatar
    };
    const fromIdb = await idbGet(KEY_PROFILE);
    if (fromIdb && fromIdb.name && fromIdb.avatar) return fromIdb;
    try {
      const raw = localStorage.getItem(FALLBACK_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.name && parsed.avatar) return parsed;
      }
    } catch (_err) {
      // ignore
    }
    return defaultProfile;
  }

  async function saveProfile(profile) {
    const ok = await idbSet(KEY_PROFILE, profile);
    if (!ok) {
      try {
        localStorage.setItem(FALLBACK_PROFILE_KEY, JSON.stringify(profile));
      } catch (_err) {
        // ignore
      }
    }
  }

  async function resetToPresets() {
    const presets = global.RHODES_DATA.createPresetPosts();
    if (!isCloudEnabled()) {
      await saveLocalPosts(presets);
      return presets;
    }
    return loadPosts();
  }

  function exportBackup(posts, profile) {
    const payload = {
      app: "RhodesIslandCommunicationChannel",
      version: 2,
      exportedAt: new Date().toISOString(),
      profile,
      posts
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rhodes-channel-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  global.RHODES_STORAGE = {
    isCloudEnabled,
    getClientId,
    setPostLikedLocal,
    loadPosts,
    savePosts,
    createPost,
    updatePost,
    deletePost,
    verifyAdminPasscode,
    subscribeRealtime,
    loadProfile,
    saveProfile,
    resetToPresets,
    exportBackup
  };
})(window);
