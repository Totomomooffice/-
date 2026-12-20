/* =========================================================
   Rhodes Island Communication Channel — Main Application
   ========================================================= */

(function () {
  const { OPERATORS, pickNpcComment, pickNpcLiker } = window.RHODES_DATA;
  const STORAGE = window.RHODES_STORAGE;

  /* ---- App State ---- */
  const state = {
    posts: [],
    profile: { name: OPERATORS.doctor.name, avatar: OPERATORS.doctor.avatar },
    filter: "all", // 'all' | 'liked' | 'mine'
    activeTag: null,
    activeDetailPostId: null,
    activeDetailImageIdx: 0,
    composerType: "Pic.",
    composerImages: [],
    playingMusicPostId: null,
    columnCount: window.innerWidth <= 680 ? 1 : 2,
    adminPasscode: "",
    lastPostTime: 0,
    isSubmittingPost: false
  };

  /* ---- DOM References ---- */
  const el = {
    canvas: document.getElementById("wireframe-canvas"),
    decorLayer: document.getElementById("bg-decor-layer"),
    telemetryClock: document.getElementById("telemetry-clock"),
    syncModeBadge: document.getElementById("sync-mode-badge"),
    btnAdminMode: document.getElementById("btn-admin-mode"),
    adminStateTag: document.getElementById("admin-state-tag"),
    btnSubmitPost: document.getElementById("btn-submit-post"),
    btnScrollTop: document.getElementById("btn-scroll-top"),
    activeTagBar: document.getElementById("active-tag-bar"),
    activeTagValue: document.getElementById("active-tag-value"),
    btnClearTag: document.getElementById("btn-clear-tag"),
    feedMasonry: document.getElementById("feed-masonry"),
    feedEmpty: document.getElementById("feed-empty"),
    emptyTitle: document.getElementById("empty-title"),
    filterWidget: document.getElementById("filter-widget"),
    filterTrigger: document.getElementById("filter-trigger"),
    filterPopover: document.getElementById("filter-popover"),
    filterCurrentLabel: document.getElementById("filter-current-label"),
    countAll: document.getElementById("count-all"),
    countLiked: document.getElementById("count-liked"),
    countMine: document.getElementById("count-mine"),
    btnExportData: document.getElementById("btn-export-data"),
    btnImportData: document.getElementById("btn-import-data"),
    btnResetData: document.getElementById("btn-reset-data"),
    importFileInput: document.getElementById("import-file-input"),
    btnOpenComposer: document.getElementById("btn-open-composer"),
    toastStack: document.getElementById("toast-stack"),
    // Detail modal
    detailModal: document.getElementById("detail-modal"),
    detailTypeLabel: document.getElementById("detail-type-label"),
    detailPostId: document.getElementById("detail-post-id"),
    btnCloseDetail: document.getElementById("btn-close-detail"),
    detailMediaPane: document.getElementById("detail-media-pane"),
    detailAvatar: document.getElementById("detail-avatar"),
    detailAuthorName: document.getElementById("detail-author-name"),
    detailTimestamp: document.getElementById("detail-timestamp"),
    btnDeletePost: document.getElementById("btn-delete-post"),
    detailCaption: document.getElementById("detail-caption"),
    detailTags: document.getElementById("detail-tags"),
    detailLikeBtn: document.getElementById("detail-like-btn"),
    detailLikeCount: document.getElementById("detail-like-count"),
    detailLikedBy: document.getElementById("detail-liked-by"),
    detailCommentCount: document.getElementById("detail-comment-count"),
    detailCommentsList: document.getElementById("detail-comments-list"),
    commentForm: document.getElementById("comment-form"),
    commentInput: document.getElementById("comment-input"),
    // Composer modal
    composerModal: document.getElementById("composer-modal"),
    btnCloseComposer: document.getElementById("btn-close-composer"),
    btnCancelComposer: document.getElementById("btn-cancel-composer"),
    composerForm: document.getElementById("composer-form"),
    composerTypeSegment: document.getElementById("composer-type-segment"),
    composerAvatarPreview: document.getElementById("composer-avatar-preview"),
    composerAvatarInput: document.getElementById("composer-avatar-input"),
    composerNickname: document.getElementById("composer-nickname"),
    identityPresets: document.getElementById("identity-presets"),
    composerPicSection: document.getElementById("composer-pic-section"),
    composerTextSection: document.getElementById("composer-text-section"),
    composerMusicSection: document.getElementById("composer-music-section"),
    composerDropzone: document.getElementById("composer-dropzone"),
    composerImageInput: document.getElementById("composer-image-input"),
    dropzonePrompt: document.getElementById("dropzone-prompt"),
    composerPreviewGrid: document.getElementById("composer-preview-grid"),
    composerCoverTitle: document.getElementById("composer-cover-title"),
    composerTrackTitle: document.getElementById("composer-track-title"),
    composerTrackArtist: document.getElementById("composer-track-artist"),
    composerCaption: document.getElementById("composer-caption"),
    composerEmojiBar: document.getElementById("composer-emoji-bar"),
    composerPrivate: document.getElementById("composer-private")
  };

  /* =========================================================
     1. 3D Wireframe Terrain Canvas + Scroll Parallax
     ========================================================= */
  function initWireframeBackground() {
    const canvas = el.canvas;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let scrollY = window.scrollY || 0;
    let targetScrollY = scrollY;
    let time = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", () => {
      targetScrollY = window.scrollY || 0;
    }, { passive: true });
    resize();

    const parallaxEls = Array.from(el.decorLayer.querySelectorAll("[data-parallax]"));

    function renderFrame() {
      time += 0.008;
      scrollY += (targetScrollY - scrollY) * 0.08;

      // Update parallax decorative elements
      for (const node of parallaxEls) {
        const speed = parseFloat(node.dataset.parallax || "0");
        const offset = -scrollY * speed;
        if (node.classList.contains("bg-kaomoji")) {
          node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) rotate(-10deg)`;
        } else {
          node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Draw perspective 3D wireframe terrain grid
      const cols = 22;
      const rows = 16;
      const fov = 420;
      const camY = 175 + scrollY * 0.06;
      const horizonY = height * 0.48 - scrollY * 0.035;
      const spacingX = 95;
      const spacingZ = 82;
      const scrollPhase = scrollY * 0.003;

      const points = [];
      for (let r = 0; r < rows; r++) {
        const rowPts = [];
        const z = 140 + r * spacingZ;
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) / 2) * spacingX;
          // Gentle terrain undulation
          const wave =
            Math.sin(c * 0.42 + time + scrollPhase) * 24 +
            Math.cos(r * 0.52 - time * 0.7 + scrollPhase * 0.6) * 18 +
            Math.sin((c + r) * 0.3) * 12;
          const y = wave;
          const scale = fov / (z + fov * 0.35);
          const sx = width * 0.5 + x * scale;
          const sy = horizonY + (camY - y) * scale;
          rowPts.push({ sx, sy, z, wave });
        }
        points.push(rowPts);
      }

      // Draw grid lines
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const depthAlpha = Math.max(0.05, 0.34 - (r / rows) * 0.27);
        ctx.strokeStyle = `rgba(255, 255, 255, ${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = points[r][c];
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      for (let c = 0; c < cols; c++) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.20)";
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = points[r][c];
          if (r === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Subtle cyan telemetry intersection nodes
      for (let r = 1; r < rows - 2; r += 3) {
        for (let c = 2; c < cols - 2; c += 4) {
          const p = points[r][c];
          const alpha = Math.max(0.12, 0.52 - (r / rows) * 0.4);
          ctx.fillStyle = `rgba(34, 199, 201, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      requestAnimationFrame(renderFrame);
    }

    requestAnimationFrame(renderFrame);
  }

  function startTelemetryClock() {
    function update() {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      el.telemetryClock.textContent = `RI-NET ${hh}:${mm}`;
    }
    update();
    setInterval(update, 15000);
  }

  /* =========================================================
     2. Web Audio Ambient Synth for Music. Posts
     ========================================================= */
  let audioCtx = null;
  let musicTimer = null;

  function stopAmbientMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    state.playingMusicPostId = null;
    updateMusicButtonsUI();
  }

  function toggleAmbientMusic(postId) {
    if (state.playingMusicPostId === postId) {
      stopAmbientMusic();
      return;
    }
    stopAmbientMusic();
    state.playingMusicPostId = postId;
    updateMusicButtonsUI();

    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0]   // G6
      ];
      let step = 0;

      const playChord = () => {
        if (state.playingMusicPostId !== postId) return;
        const now = audioCtx.currentTime;
        const notes = chords[step % chords.length];
        step++;
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = idx === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.032, now + idx * 0.06 + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.06);
          osc.stop(now + 2.3);
        });
      };

      playChord();
      musicTimer = setInterval(playChord, 2300);
    } catch (_err) {
      // Ignore if audio playback blocked
    }
  }

  function updateMusicButtonsUI() {
    document.querySelectorAll("[data-music-play]").forEach((btn) => {
      const pid = btn.getAttribute("data-music-play");
      const playing = state.playingMusicPostId === pid;
      btn.innerHTML = playing ? "❚❚" : "▶";
      const eq = btn.closest(".music-player-row")?.querySelector(".music-eq");
      if (eq) eq.classList.toggle("playing", playing);
    });
  }

  /* =========================================================
     3. Formatting & Helper Utilities
     ========================================================= */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatCaptionHtml(caption) {
    const escaped = escapeHtml(caption);
    return escaped.replace(/(#[^\s#]+)/g, '<span class="caption-hashtag" data-tag="$1">$1</span>');
  }

  function formatRelativeTime(ts) {
    const diff = Math.max(0, Date.now() - ts);
    const sec = Math.floor(diff / 1000);
    if (sec < 45) return "刚刚";
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} 分钟前`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr} 小时前`;
    const d = new Date(ts);
    return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function compressImageFile(file, maxEdge = 1280, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("读取图片失败"));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (file.type === "image/gif" || file.type === "image/svg+xml") {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
        img.onload = () => {
          let { width, height } = img;
          if (width <= maxEdge && height <= maxEdge) {
            resolve(dataUrl);
            return;
          }
          const ratio = Math.min(maxEdge / width, maxEdge / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
          const c = document.createElement("canvas");
          c.width = width;
          c.height = height;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function showToast(htmlText, avatarUrl = null, onClick = null) {
    const item = document.createElement("div");
    item.className = "toast-item";
    item.innerHTML = `
      ${avatarUrl ? `<img class="toast-avatar" src="${avatarUrl}" alt="" />` : ""}
      <div class="toast-text">${htmlText}</div>
    `;
    if (onClick) {
      item.addEventListener("click", () => {
        onClick();
        dismiss();
      });
    }
    el.toastStack.appendChild(item);

    let closed = false;
    function dismiss() {
      if (closed) return;
      closed = true;
      item.classList.add("out");
      setTimeout(() => item.remove(), 260);
    }
    setTimeout(dismiss, 4200);
  }

  /* =========================================================
     4. Filtering & Dual-Column Masonry Feed Rendering
     ========================================================= */
  function getFilteredPosts() {
    let list = [...state.posts].sort((a, b) => b.createdAt - a.createdAt);
    if (state.filter === "liked") {
      list = list.filter((p) => p.likedByUser);
    } else if (state.filter === "mine") {
      list = list.filter((p) => p.isMine);
    }
    if (state.activeTag) {
      list = list.filter((p) => (p.caption || "").includes(state.activeTag));
    }
    return list;
  }

  function updateFilterCounts() {
    el.countAll.textContent = state.posts.length;
    el.countLiked.textContent = state.posts.filter((p) => p.likedByUser).length;
    el.countMine.textContent = state.posts.filter((p) => p.isMine).length;

    const labels = { all: "全部", liked: "我的赞", mine: "我的发布" };
    el.filterCurrentLabel.textContent = labels[state.filter] || "全部";

    el.filterPopover.querySelectorAll(".filter-option").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === state.filter);
    });

    if (state.activeTag) {
      el.activeTagBar.classList.remove("hidden");
      el.activeTagValue.textContent = state.activeTag;
    } else {
      el.activeTagBar.classList.add("hidden");
    }
  }

  function estimateCardWeight(post) {
    let w = 130 + Math.min(200, (post.caption || "").length * 0.85);
    if (post.type === "Pic." && post.images && post.images.length > 0) w += 260;
    else if (post.type === "Text.") w += 120;
    else if (post.type === "Music.") w += 130;
    return w;
  }

  function buildPostCardElement(post, idx) {
    const card = document.createElement("article");
    card.className = "post-card";
    card.dataset.postId = post.id;
    card.style.animationDelay = `${Math.min(idx * 45, 280)}ms`;

    const typePrefix = post.type.replace(".", "");
    const authorOverlayHtml = `
      <div class="card-author-overlay">
        <img class="card-author-avatar" src="${post.author.avatar}" alt="${escapeHtml(post.author.name)}" />
        <span class="card-author-name">${escapeHtml(post.author.name)}</span>
      </div>
    `;

    let mediaHtml = "";
    if (post.type === "Pic." && post.images && post.images.length > 0) {
      const multiBadge =
        post.images.length > 1
          ? `
            <div class="card-multi-badge" title="共 ${post.images.length} 张图片">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <rect x="7" y="7" width="13" height="13" rx="2"></rect>
                <path d="M4 16V6a2 2 0 0 1 2-2h10"></path>
              </svg>
              <span>${post.images.length}</span>
            </div>
          `
          : "";

      mediaHtml = `
        <div class="card-media-wrap">
          ${authorOverlayHtml}
          ${multiBadge}
          <img class="card-media-img" src="${post.images[0]}" alt="${escapeHtml(post.author.name)} 的动态图片" loading="lazy" />
          <div class="card-media-fade"></div>
        </div>
      `;
    } else if (post.type === "Music.") {
      const isPlaying = state.playingMusicPostId === post.id;
      mediaHtml = `
        <div class="card-music-cover">
          ${authorOverlayHtml}
          <div class="music-player-row">
            <button type="button" class="music-play-btn" data-music-play="${post.id}" title="试听氛围旋律">${isPlaying ? "❚❚" : "▶"}</button>
            <div class="music-track-meta">
              <div class="music-track-title">${escapeHtml(post.trackTitle || "Rhodes Deck Breeze")}</div>
              <div class="music-track-artist">${escapeHtml(post.trackArtist || "MSR // 塞壬唱片")}</div>
            </div>
            <div class="music-eq ${isPlaying ? "playing" : ""}">
              <span></span><span></span><span></span><span></span>
            </div>
          </div>
          <div class="card-media-fade" style="height: 36px;"></div>
        </div>
      `;
    } else {
      mediaHtml = `
        <div class="card-text-cover">
          ${authorOverlayHtml}
          <div class="card-text-cover-title">${escapeHtml(post.coverTitle || "罗德岛频道广播")}</div>
          <div class="card-text-cover-code">PRTS // TEXT TRANSMISSION</div>
          <div class="card-media-fade" style="height: 34px;"></div>
        </div>
      `;
    }

    const privateBadgeHtml = post.isPrivate
      ? `<div class="private-badge">🔒 &lt;仅自身可见&gt;</div>`
      : "";

    card.innerHTML = `
      <div class="card-top-strip">
        <span class="card-type-label">${escapeHtml(typePrefix)}<span class="dot">.</span></span>
        <span class="card-top-meta">${formatRelativeTime(post.createdAt)}</span>
      </div>
      ${mediaHtml}
      <div class="card-body">
        ${privateBadgeHtml}
        <div class="card-caption">${formatCaptionHtml(post.caption)}</div>
        <div class="card-footer">
          <button type="button" class="like-btn ${post.likedByUser ? "liked" : ""}" data-like-id="${post.id}">
            <span class="like-circle">
              <svg class="like-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </span>
            <span class="like-text">点赞</span>
            <span class="like-count">${post.likesCount}</span>
          </button>
          <span class="card-comment-pill" title="评论数">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
            <span>${(post.comments || []).length}</span>
          </span>
        </div>
      </div>
    `;

    // Like button click (prevent opening detail modal)
    const likeBtn = card.querySelector("[data-like-id]");
    likeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLike(post.id, likeBtn);
    });

    // Music play button click
    const musicBtn = card.querySelector("[data-music-play]");
    if (musicBtn) {
      musicBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleAmbientMusic(post.id);
      });
    }

    // Hashtag click
    card.querySelectorAll(".caption-hashtag").forEach((tagEl) => {
      tagEl.addEventListener("click", (e) => {
        e.stopPropagation();
        setActiveTag(tagEl.dataset.tag);
      });
    });

    // Open detail lightbox
    card.addEventListener("click", () => {
      openDetailModal(post.id);
    });

    return card;
  }

  function renderFeed() {
    updateFilterCounts();
    const posts = getFilteredPosts();
    el.feedMasonry.innerHTML = "";

    if (posts.length === 0) {
      el.feedEmpty.classList.remove("hidden");
      if (state.filter === "liked") {
        el.emptyTitle.textContent = "你还没有点赞过任何动态";
      } else if (state.filter === "mine") {
        el.emptyTitle.textContent = "你还没有发布过动态";
      } else {
        el.emptyTitle.textContent = "暂无符合条件的动态";
      }
      return;
    }

    el.feedEmpty.classList.add("hidden");

    const numCols = state.columnCount;
    const colEls = [];
    const colHeights = new Array(numCols).fill(0);

    for (let i = 0; i < numCols; i++) {
      const col = document.createElement("div");
      col.className = "masonry-col";
      el.feedMasonry.appendChild(col);
      colEls.push(col);
    }

    posts.forEach((post, idx) => {
      let targetCol = 0;
      for (let c = 1; c < numCols; c++) {
        if (colHeights[c] < colHeights[targetCol]) targetCol = c;
      }
      const cardEl = buildPostCardElement(post, idx);
      colEls[targetCol].appendChild(cardEl);
      colHeights[targetCol] += estimateCardWeight(post);
    });
  }

  function setActiveTag(tag) {
    state.activeTag = state.activeTag === tag ? null : tag;
    renderFeed();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* =========================================================
     5. Like Interaction (with Elastic Bounce & Ripple)
     ========================================================= */
  async function toggleLike(postId, triggerBtn = null) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;

    post.likedByUser = !post.likedByUser;
    post.likesCount = Math.max(0, post.likesCount + (post.likedByUser ? 1 : -1));
    if (!Array.isArray(post.likedByNames)) post.likedByNames = [];

    const myName = state.profile.name || "博士";
    if (post.likedByUser) {
      if (!post.likedByNames.includes(myName)) post.likedByNames.unshift(myName);
    } else {
      post.likedByNames = post.likedByNames.filter((n) => n !== myName);
    }

    STORAGE.setPostLikedLocal(post.id, post.likedByUser);
    await STORAGE.updatePost(post, state.posts);
    updateFilterCounts();

    // Update all matching like buttons in DOM without jarring full re-render
    document.querySelectorAll(`[data-like-id="${postId}"]`).forEach((btn) => {
      btn.classList.toggle("liked", post.likedByUser);
      const countSpan = btn.querySelector(".like-count");
      if (countSpan) countSpan.textContent = post.likesCount;
      if (post.likedByUser) {
        btn.classList.remove("pop");
        void btn.offsetWidth;
        btn.classList.add("pop");
      }
    });

    if (state.activeDetailPostId === postId) {
      syncDetailLikeUI(post);
      if (triggerBtn === el.detailLikeBtn && post.likedByUser) {
        el.detailLikeBtn.classList.remove("pop");
        void el.detailLikeBtn.offsetWidth;
        el.detailLikeBtn.classList.add("pop");
      }
    }

    // If user is currently viewing "我的赞" and unlikes a post, refresh feed
    if (state.filter === "liked" && !post.likedByUser) {
      renderFeed();
    }
  }

  /* =========================================================
     6. Detail Lightbox Modal
     ========================================================= */
  function openDetailModal(postId) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;

    state.activeDetailPostId = postId;
    state.activeDetailImageIdx = 0;

    el.detailTypeLabel.textContent = post.type;
    el.detailPostId.textContent = `CH-${String(post.id).slice(-4).toUpperCase()}`;
    el.detailAvatar.src = post.author.avatar;
    el.detailAuthorName.textContent = post.author.name;
    el.detailTimestamp.textContent = formatRelativeTime(post.createdAt);
    const canDelete = post.isMine || !!state.adminPasscode;
    el.btnDeletePost.classList.toggle("hidden", !canDelete);
    el.btnDeletePost.textContent = state.adminPasscode && !post.isMine ? "管理员删除" : "删除";

    el.detailCaption.innerHTML = formatCaptionHtml(post.caption);
    el.detailCaption.querySelectorAll(".caption-hashtag").forEach((tagEl) => {
      tagEl.addEventListener("click", () => {
        closeDetailModal();
        setActiveTag(tagEl.dataset.tag);
      });
    });

    el.detailTags.innerHTML = post.isPrivate
      ? `<span class="private-badge">🔒 &lt;仅自身可见&gt;</span>`
      : "";

    renderDetailMedia(post);
    syncDetailLikeUI(post);
    renderDetailComments(post);

    el.detailModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function renderDetailMedia(post) {
    const pane = el.detailMediaPane;
    pane.innerHTML = "";

    if (post.type === "Pic." && post.images && post.images.length > 0) {
      const idx = Math.max(0, Math.min(state.activeDetailImageIdx, post.images.length - 1));
      state.activeDetailImageIdx = idx;

      const img = document.createElement("img");
      img.className = "detail-main-img";
      img.src = post.images[idx];
      img.alt = "动态大图";
      pane.appendChild(img);

      if (post.images.length > 1) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "carousel-nav-btn carousel-prev";
        prevBtn.innerHTML = "‹";
        prevBtn.addEventListener("click", () => {
          state.activeDetailImageIdx = (idx - 1 + post.images.length) % post.images.length;
          renderDetailMedia(post);
        });

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "carousel-nav-btn carousel-next";
        nextBtn.innerHTML = "›";
        nextBtn.addEventListener("click", () => {
          state.activeDetailImageIdx = (idx + 1) % post.images.length;
          renderDetailMedia(post);
        });

        const dots = document.createElement("div");
        dots.className = "carousel-dots";
        post.images.forEach((_, i) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = `carousel-dot ${i === idx ? "active" : ""}`;
          dot.addEventListener("click", () => {
            state.activeDetailImageIdx = i;
            renderDetailMedia(post);
          });
          dots.appendChild(dot);
        });

        pane.appendChild(prevBtn);
        pane.appendChild(nextBtn);
        pane.appendChild(dots);
      }
    } else if (post.type === "Music.") {
      const isPlaying = state.playingMusicPostId === post.id;
      pane.innerHTML = `
        <div class="detail-cover-showcase">
          <div class="card-music-cover" style="padding: 64px 24px 48px;">
            <div class="music-player-row">
              <button type="button" class="music-play-btn" data-music-play="${post.id}">${isPlaying ? "❚❚" : "▶"}</button>
              <div class="music-track-meta">
                <div class="music-track-title">${escapeHtml(post.trackTitle || "Rhodes Deck Breeze")}</div>
                <div class="music-track-artist">${escapeHtml(post.trackArtist || "MSR // 塞壬唱片")}</div>
              </div>
              <div class="music-eq ${isPlaying ? "playing" : ""}">
                <span></span><span></span><span></span><span></span>
              </div>
            </div>
          </div>
        </div>
      `;
      const btn = pane.querySelector("[data-music-play]");
      if (btn) btn.addEventListener("click", () => toggleAmbientMusic(post.id));
    } else {
      pane.innerHTML = `
        <div class="detail-cover-showcase">
          <div class="card-text-cover" style="padding: 64px 24px 52px;">
            <div class="card-text-cover-title" style="font-size: 22px;">${escapeHtml(post.coverTitle || "罗德岛频道广播")}</div>
            <div class="card-text-cover-code">PRTS // RHODES ISLAND COMMUNICATION CHANNEL</div>
          </div>
        </div>
      `;
    }
  }

  function syncDetailLikeUI(post) {
    el.detailLikeBtn.classList.toggle("liked", post.likedByUser);
    el.detailLikeCount.textContent = post.likesCount;

    const names = post.likedByNames || [];
    if (names.length > 0) {
      const preview = names.slice(0, 3).join("、");
      const extra = post.likesCount > names.length ? ` 等 ${post.likesCount} 人觉得很赞` : " 觉得很赞";
      el.detailLikedBy.textContent = `${preview}${extra}`;
    } else {
      el.detailLikedBy.textContent = post.likesCount > 0 ? `${post.likesCount} 人觉得很赞` : "成为第一个点赞的人";
    }
  }

  function renderDetailComments(post) {
    const comments = post.comments || [];
    el.detailCommentCount.textContent = comments.length;
    el.detailCommentsList.innerHTML = "";

    if (comments.length === 0) {
      el.detailCommentsList.innerHTML = `<div class="comments-empty">还没有人留言，来写下第一条回应吧 :D</div>`;
      return;
    }

    comments.forEach((c) => {
      const item = document.createElement("div");
      item.className = "comment-item";
      item.innerHTML = `
        <img class="comment-avatar" src="${c.authorAvatar}" alt="${escapeHtml(c.authorName)}" />
        <div class="comment-bubble">
          <div class="comment-meta">
            <span class="comment-author">${escapeHtml(c.authorName)}</span>
            <span class="comment-time">${formatRelativeTime(c.createdAt)}</span>
          </div>
          <div class="comment-text">${escapeHtml(c.text)}</div>
        </div>
      `;
      el.detailCommentsList.appendChild(item);
    });
  }

  function closeDetailModal() {
    state.activeDetailPostId = null;
    el.detailModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  /* =========================================================
     7. NPC Auto-Interaction Engine (Mini-Game Feel)
     ========================================================= */
  function scheduleNpcInteractions(postId) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post || post.isPrivate) return;

    const commentedNpcIds = [];

    // 1st wave: Quick NPC Like (2.5s)
    setTimeout(async () => {
      const target = state.posts.find((p) => p.id === postId);
      if (!target) return;
      const liker = pickNpcLiker(target.likedByNames || []);
      if (!liker) return;

      target.likesCount += 1;
      target.likedByNames = [liker.name, ...(target.likedByNames || [])];
      await STORAGE.updatePost(target, state.posts);
      refreshPostLive(target);
      showToast(`<strong>${escapeHtml(liker.name)}</strong> 赞了你的新动态`, liker.avatar, () => openDetailModal(postId));
    }, 2500);

    // 2nd wave: First NPC Comment + Like (6.5s)
    setTimeout(async () => {
      const target = state.posts.find((p) => p.id === postId);
      if (!target) return;
      const picked = pickNpcComment(target, commentedNpcIds);
      if (!picked) return;
      commentedNpcIds.push(picked.op.id);

      target.comments.push({
        id: `c-npc-${Date.now()}`,
        authorName: picked.op.name,
        authorAvatar: picked.op.avatar,
        text: picked.text,
        createdAt: Date.now()
      });
      if (!target.likedByNames.includes(picked.op.name)) {
        target.likesCount += 1;
        target.likedByNames.unshift(picked.op.name);
      }
      await STORAGE.updatePost(target, state.posts);
      refreshPostLive(target);
      showToast(`<strong>${escapeHtml(picked.op.name)}</strong> 评论了你：「${escapeHtml(picked.text.slice(0, 22))}…」`, picked.op.avatar, () => openDetailModal(postId));
    }, 6500);

    // 3rd wave: Second NPC Comment (13s)
    setTimeout(async () => {
      const target = state.posts.find((p) => p.id === postId);
      if (!target) return;
      const picked = pickNpcComment(target, commentedNpcIds);
      if (!picked) return;
      commentedNpcIds.push(picked.op.id);

      target.comments.push({
        id: `c-npc-${Date.now()}`,
        authorName: picked.op.name,
        authorAvatar: picked.op.avatar,
        text: picked.text,
        createdAt: Date.now()
      });
      if (!target.likedByNames.includes(picked.op.name)) {
        target.likesCount += 1;
        target.likedByNames.unshift(picked.op.name);
      }
      await STORAGE.updatePost(target, state.posts);
      refreshPostLive(target);
      showToast(`<strong>${escapeHtml(picked.op.name)}</strong> 也来留言互动了！`, picked.op.avatar, () => openDetailModal(postId));
    }, 13000);
  }

  function refreshPostLive(post) {
    // Update card counters in place
    const card = el.feedMasonry.querySelector(`[data-post-id="${post.id}"]`);
    if (card) {
      const likeCountEl = card.querySelector(".like-count");
      if (likeCountEl) likeCountEl.textContent = post.likesCount;
      const commentEl = card.querySelector(".card-comment-pill span");
      if (commentEl) commentEl.textContent = (post.comments || []).length;
    }
    if (state.activeDetailPostId === post.id) {
      syncDetailLikeUI(post);
      renderDetailComments(post);
    }
  }

  /* =========================================================
     8. Post Composer Modal
     ========================================================= */
  function openComposerModal() {
    el.composerAvatarPreview.src = state.profile.avatar;
    el.composerNickname.value = state.profile.name;
    setComposerType("Pic.");
    state.composerImages = [];
    renderComposerPreviews();
    el.composerCoverTitle.value = "";
    el.composerTrackTitle.value = "";
    el.composerTrackArtist.value = "";
    el.composerCaption.value = "";
    el.composerPrivate.checked = false;

    el.composerModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeComposerModal() {
    el.composerModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  function setComposerType(type) {
    state.composerType = type;
    el.composerTypeSegment.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === type);
    });
    el.composerPicSection.classList.toggle("hidden", type !== "Pic.");
    el.composerTextSection.classList.toggle("hidden", type !== "Text.");
    el.composerMusicSection.classList.toggle("hidden", type !== "Music.");
  }

  function renderComposerPreviews() {
    const grid = el.composerPreviewGrid;
    grid.innerHTML = "";
    if (state.composerImages.length === 0) {
      el.dropzonePrompt.classList.remove("hidden");
      grid.classList.add("hidden");
      return;
    }

    el.dropzonePrompt.classList.add("hidden");
    grid.classList.remove("hidden");

    state.composerImages.forEach((src, i) => {
      const box = document.createElement("div");
      box.className = "preview-thumb";
      box.innerHTML = `
        <img src="${src}" alt="预览图 ${i + 1}" />
        <button type="button" class="preview-remove" title="移除图片">✕</button>
      `;
      box.querySelector(".preview-remove").addEventListener("click", (e) => {
        e.stopPropagation();
        state.composerImages.splice(i, 1);
        renderComposerPreviews();
      });
      grid.appendChild(box);
    });

    if (state.composerImages.length < 9) {
      const addMore = document.createElement("div");
      addMore.className = "preview-add-more";
      addMore.title = "继续添加图片";
      addMore.textContent = "+";
      addMore.addEventListener("click", (e) => {
        e.stopPropagation();
        el.composerImageInput.click();
      });
      grid.appendChild(addMore);
    }
  }

  async function handleImageFiles(files) {
    const valid = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!valid.length) return;
    const remaining = Math.max(0, 9 - state.composerImages.length);
    for (const file of valid.slice(0, remaining)) {
      try {
        const compressed = await compressImageFile(file, 1280, 0.84);
        state.composerImages.push(compressed);
      } catch (_err) {
        // skip unreadable file
      }
    }
    renderComposerPreviews();
  }

  function insertAtCursor(textarea, text) {
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const before = textarea.value.slice(0, start);
    const after = textarea.value.slice(end);
    textarea.value = before + text + after;
    const nextPos = start + text.length;
    textarea.focus();
    textarea.setSelectionRange(nextPos, nextPos);
  }

  /* =========================================================
     9. Event Bindings
     ========================================================= */
  function bindEvents() {
    // Top capsule back button -> scroll to top & clear tag filter
    el.btnScrollTop.addEventListener("click", () => {
      if (state.activeTag) {
        state.activeTag = null;
        renderFeed();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    el.btnClearTag.addEventListener("click", () => {
      state.activeTag = null;
      renderFeed();
    });

    // Bottom-left filter popover toggle
    el.filterTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = el.filterPopover.classList.contains("hidden");
      el.filterPopover.classList.toggle("hidden", !willOpen);
      el.filterTrigger.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (e) => {
      if (!el.filterWidget.contains(e.target)) {
        el.filterPopover.classList.add("hidden");
        el.filterTrigger.setAttribute("aria-expanded", "false");
      }
    });

    el.filterPopover.querySelectorAll(".filter-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        el.filterPopover.classList.add("hidden");
        el.filterTrigger.setAttribute("aria-expanded", "false");
        renderFeed();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Data backup / import / reset
    el.btnExportData.addEventListener("click", () => {
      STORAGE.exportBackup(state.posts, state.profile);
      showToast("已导出本地频道备份文件（JSON）");
    });

    el.btnImportData.addEventListener("click", () => {
      el.importFileInput.click();
    });

    el.importFileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed.posts)) throw new Error("格式无效");
        state.posts = parsed.posts;
        if (parsed.profile && parsed.profile.name && parsed.profile.avatar) {
          state.profile = parsed.profile;
          await STORAGE.saveProfile(state.profile);
        }
        await STORAGE.savePosts(state.posts);
        renderFeed();
        showToast(`成功导入 <strong>${state.posts.length}</strong> 条动态记录`);
      } catch (_err) {
        showToast("导入失败：请选择有效的频道 JSON 备份文件");
      }
    });

    el.btnResetData.addEventListener("click", async () => {
      if (STORAGE.isCloudEnabled()) {
        state.posts = await STORAGE.loadPosts();
        el.filterPopover.classList.add("hidden");
        renderFeed();
        showToast("已重新从云端同步最新动态");
        return;
      }
      if (!window.confirm("确定要重置为初始预设动态吗？当前未导出的自定义动态将被清空。")) return;
      state.posts = await STORAGE.resetToPresets();
      state.filter = "all";
      state.activeTag = null;
      el.filterPopover.classList.add("hidden");
      renderFeed();
      showToast("已恢复罗德岛初始预设动态");
    });

    // Admin Mode toggle
    el.btnAdminMode.addEventListener("click", async () => {
      if (state.adminPasscode) {
        state.adminPasscode = "";
        updateAdminUI();
        showToast("已退出管理员模式");
        return;
      }
      const input = window.prompt("请输入管理员密码（在 supabase_schema.sql 中设置）：");
      if (!input) return;
      const res = await STORAGE.verifyAdminPasscode(input.trim());
      if (res.ok) {
        state.adminPasscode = input.trim();
        updateAdminUI();
        el.filterPopover.classList.add("hidden");
        showToast("🛡️ 管理员模式已开启：点开任意动态详情可删除");
      } else {
        showToast("管理员密码错误，请重试");
      }
    });

    // Detail modal events
    el.btnCloseDetail.addEventListener("click", closeDetailModal);
    el.detailModal.addEventListener("click", (e) => {
      if (e.target === el.detailModal) closeDetailModal();
    });

    el.detailLikeBtn.addEventListener("click", () => {
      if (state.activeDetailPostId) {
        toggleLike(state.activeDetailPostId, el.detailLikeBtn);
      }
    });

    el.btnDeletePost.addEventListener("click", async () => {
      if (!state.activeDetailPostId) return;
      const post = state.posts.find((p) => p.id === state.activeDetailPostId);
      if (!post) return;
      const confirmMsg = state.adminPasscode && !post.isMine
        ? "【管理员操作】确定要从云端永久删除这条群友动态吗？"
        : "确定删除这条动态吗？";
      if (!window.confirm(confirmMsg)) return;

      const res = await STORAGE.deletePost(post, state.posts, state.adminPasscode);
      if (!res.ok) {
        showToast(`删除失败：${escapeHtml(res.error || "权限不足")}`);
        return;
      }
      state.posts = state.posts.filter((p) => p.id !== post.id);
      closeDetailModal();
      renderFeed();
      showToast("已删除该条动态");
    });

    el.commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = el.commentInput.value.trim();
      if (!text || !state.activeDetailPostId) return;
      const post = state.posts.find((p) => p.id === state.activeDetailPostId);
      if (!post) return;

      post.comments = post.comments || [];
      post.comments.push({
        id: `c-user-${Date.now()}`,
        authorName: state.profile.name || "博士",
        authorAvatar: state.profile.avatar,
        text,
        createdAt: Date.now()
      });

      el.commentInput.value = "";
      await STORAGE.updatePost(post, state.posts);
      refreshPostLive(post);
      // Scroll comment list to bottom
      el.detailCommentsList.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    // Composer modal events
    el.btnOpenComposer.addEventListener("click", openComposerModal);
    el.btnCloseComposer.addEventListener("click", closeComposerModal);
    el.btnCancelComposer.addEventListener("click", closeComposerModal);
    el.composerModal.addEventListener("click", (e) => {
      if (e.target === el.composerModal) closeComposerModal();
    });

    el.composerTypeSegment.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => setComposerType(btn.dataset.type));
    });

    // Identity preset chips
    el.identityPresets.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const op = OPERATORS[chip.dataset.preset];
        if (!op) return;
        state.profile = { name: op.name, avatar: op.avatar };
        el.composerNickname.value = op.name;
        el.composerAvatarPreview.src = op.avatar;
        STORAGE.saveProfile(state.profile);
      });
    });

    // Custom avatar upload
    el.composerAvatarInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file, 256, 0.86);
        state.profile.avatar = dataUrl;
        el.composerAvatarPreview.src = dataUrl;
        STORAGE.saveProfile(state.profile);
      } catch (_err) {
        showToast("头像上传失败，请重试");
      }
    });

    // Image dropzone click + drag & drop
    el.composerDropzone.addEventListener("click", () => {
      el.composerImageInput.click();
    });

    el.composerImageInput.addEventListener("change", (e) => {
      if (e.target.files?.length) {
        handleImageFiles(e.target.files);
      }
      e.target.value = "";
    });

    el.composerDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.composerDropzone.classList.add("dragover");
    });

    el.composerDropzone.addEventListener("dragleave", () => {
      el.composerDropzone.classList.remove("dragover");
    });

    el.composerDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.composerDropzone.classList.remove("dragover");
      if (e.dataTransfer?.files?.length) {
        handleImageFiles(e.dataTransfer.files);
      }
    });

    // Quick Emoji & Tag insertion
    el.composerEmojiBar.querySelectorAll(".emoji-btn").forEach((btn) => {
      btn.addEventListener("click", () => insertAtCursor(el.composerCaption, btn.textContent));
    });

    document.querySelectorAll(".tag-picker-row .tag-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const tag = chip.dataset.tag;
        const prefix = el.composerCaption.value && !el.composerCaption.value.endsWith(" ") && !el.composerCaption.value.endsWith("\n") ? " " : "";
        insertAtCursor(el.composerCaption, `${prefix}${tag} `);
      });
    });

    // Composer form submit
    el.composerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.isSubmittingPost) return;

      const cooldown = (window.RHODES_CONFIG && Number(window.RHODES_CONFIG.POST_COOLDOWN_SECONDS)) || 10;
      const elapsedSec = (Date.now() - state.lastPostTime) / 1000;
      if (STORAGE.isCloudEnabled() && state.lastPostTime > 0 && elapsedSec < cooldown) {
        const wait = Math.ceil(cooldown - elapsedSec);
        showToast(`发帖太快啦，请 ${wait} 秒后再试 :D`);
        return;
      }

      const nickname = el.composerNickname.value.trim() || "博士";
      const caption = el.composerCaption.value.trim();

      if (state.composerType === "Pic." && state.composerImages.length === 0) {
        showToast("Pic. 图文动态请至少上传一张图片，或切换为 Text. 文字动态");
        return;
      }
      if (!caption && state.composerType !== "Pic.") {
        showToast("请输入一点配文内容再发布吧");
        return;
      }

      state.isSubmittingPost = true;
      const origBtnText = el.btnSubmitPost.textContent;
      el.btnSubmitPost.textContent = STORAGE.isCloudEnabled() && !el.composerPrivate.checked ? "上传同步中..." : "发布中...";
      el.btnSubmitPost.disabled = true;

      try {
        // Persist latest custom profile
        state.profile = { name: nickname, avatar: el.composerAvatarPreview.src };
        await STORAGE.saveProfile(state.profile);

        const newPost = {
          id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: state.composerType,
          author: { name: nickname, avatar: state.profile.avatar },
          ownerToken: STORAGE.getClientId(),
          isMine: true,
          isPrivate: el.composerPrivate.checked,
          images: state.composerType === "Pic." ? [...state.composerImages] : [],
          coverTitle: state.composerType === "Text." ? (el.composerCoverTitle.value.trim() || "罗德岛日常记录") : "",
          trackTitle: state.composerType === "Music." ? (el.composerTrackTitle.value.trim() || "Rhodes Deck Breeze") : "",
          trackArtist: state.composerType === "Music." ? (el.composerTrackArtist.value.trim() || "MSR // 塞壬唱片") : "",
          caption: caption || "分享一张此刻的画面 ✨",
          createdAt: Date.now(),
          likedByUser: false,
          likesCount: 0,
          likedByNames: [],
          comments: []
        };

        state.posts.unshift(newPost);
        const res = await STORAGE.createPost(newPost, state.posts);
        if (!res.ok) {
          state.posts = state.posts.filter((p) => p.id !== newPost.id);
          showToast(`发布失败：${escapeHtml(res.error || "请检查网络或 Supabase 配置")}`);
          return;
        }

        state.lastPostTime = Date.now();
        if (state.filter === "liked") state.filter = "all";
        state.activeTag = null;

        closeComposerModal();
        renderFeed();
        window.scrollTo({ top: 0, behavior: "smooth" });

        if (newPost.isPrivate) {
          showToast("已发布 &lt;仅自身可见&gt; 动态至本地终端（不会上传云端）", newPost.author.avatar);
        } else {
          const msg = STORAGE.isCloudEnabled()
            ? "动态已同步至全群云端频道！干员们也在赶来围观…"
            : "动态已发布至罗德岛频道！干员们正在赶来围观…";
          showToast(msg, newPost.author.avatar);
          scheduleNpcInteractions(newPost.id);
        }
      } finally {
        state.isSubmittingPost = false;
        el.btnSubmitPost.textContent = origBtnText;
        el.btnSubmitPost.disabled = false;
      }
    });

    // Keyboard shortcuts (Esc / Left / Right)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!el.detailModal.classList.contains("hidden")) closeDetailModal();
        if (!el.composerModal.classList.contains("hidden")) closeComposerModal();
      } else if (state.activeDetailPostId && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        if (document.activeElement === el.commentInput) return;
        const post = state.posts.find((p) => p.id === state.activeDetailPostId);
        if (!post || !post.images || post.images.length <= 1) return;
        const delta = e.key === "ArrowRight" ? 1 : -1;
        state.activeDetailImageIdx = (state.activeDetailImageIdx + delta + post.images.length) % post.images.length;
        renderDetailMedia(post);
      }
    });

    // Responsive masonry column recount on resize
    window.addEventListener("resize", () => {
      const nextCols = window.innerWidth <= 680 ? 1 : 2;
      if (nextCols !== state.columnCount) {
        state.columnCount = nextCols;
        renderFeed();
      }
    });
  }

  function updateAdminUI() {
    const active = !!state.adminPasscode;
    el.btnAdminMode.classList.toggle("active", active);
    el.adminStateTag.textContent = active ? "ON" : "OFF";
    if (state.activeDetailPostId) {
      const post = state.posts.find((p) => p.id === state.activeDetailPostId);
      if (post) {
        const canDelete = post.isMine || active;
        el.btnDeletePost.classList.toggle("hidden", !canDelete);
        el.btnDeletePost.textContent = active && !post.isMine ? "管理员删除" : "删除";
      }
    }
  }

  function setupCloudRealtime() {
    const isCloud = STORAGE.isCloudEnabled();
    if (el.syncModeBadge) {
      el.syncModeBadge.textContent = isCloud ? "CLOUD LIVE" : "LOCAL MODE";
      el.syncModeBadge.classList.toggle("cloud", isCloud);
    }
    if (!isCloud) return;

    STORAGE.subscribeRealtime({
      onInsert(incoming) {
        if (state.posts.some((p) => p.id === incoming.id)) return;
        state.posts.unshift(incoming);
        renderFeed();
        if (!incoming.isMine) {
          showToast(
            `<strong>${escapeHtml(incoming.author.name)}</strong> 发布了新动态`,
            incoming.author.avatar,
            () => openDetailModal(incoming.id)
          );
        }
      },
      onUpdate(updated) {
        const idx = state.posts.findIndex((p) => p.id === updated.id);
        if (idx === -1) return;
        // Keep local user's likedByUser flag intact
        updated.likedByUser = state.posts[idx].likedByUser;
        state.posts[idx] = updated;
        refreshPostLive(updated);
      },
      onDelete(deletedId) {
        if (!state.posts.some((p) => p.id === deletedId)) return;
        state.posts = state.posts.filter((p) => p.id !== deletedId);
        if (state.activeDetailPostId === deletedId) {
          closeDetailModal();
          showToast("当前查看的动态已被删除");
        }
        renderFeed();
      }
    });
  }

  /* =========================================================
     10. Bootstrap
     ========================================================= */
  async function init() {
    initWireframeBackground();
    startTelemetryClock();
    bindEvents();
    setupCloudRealtime();

    const [posts, profile] = await Promise.all([
      STORAGE.loadPosts(),
      STORAGE.loadProfile()
    ]);
    state.posts = posts;
    state.profile = profile;
    renderFeed();
  }

  init();
})();
