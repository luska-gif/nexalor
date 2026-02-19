const STORAGE_KEYS = {
  videos: "nexalor_videos",
  likes: "nexalor_likes",
  adminSession: "nexalor_admin_session",
  history: "nexalor_history",
  visitorId: "nexalor_visitor_id",
  comments: "nexalor_comments",
};

const ADMIN_PASSWORD = "lvttr2010";
const ADMIN_CATEGORY_CHOICES = ["Tech", "Gaming", "Music", "Education", "Film", "Sport", "News", "Voyage"];
const CATEGORY_PAGE_MAP = {
  Tech: "categorie-tech.html",
  Gaming: "categorie-gaming.html",
  Music: "categorie-music.html",
  Education: "categorie-education.html",
  Film: "categorie-film.html",
  Sport: "categorie-sport.html",
  News: "categorie-news.html",
  Voyage: "categorie-voyage.html",
};

const DEFAULT_VIDEOS = [
  {
    id: "1",
    title: "Nexalor Launch Teaser",
    description: "Bienvenue sur Nexalor, plateforme video moderne inspiree de YouTube x Netflix.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnail: "https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=1000&q=80",
    views: 1214,
    likes: 86,
    category: "Tech",
    publishedAt: "2026-01-10",
  },
  {
    id: "2",
    title: "Tech Vision 2030",
    description: "Un apercu de l'innovation a venir dans le monde du streaming et du web.",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
    views: 857,
    likes: 44,
    category: "Innovation",
    publishedAt: "2026-01-19",
  },
  {
    id: "3",
    title: "Cinematic Drone Journey",
    description: "Voyage aerien avec une ambiance visuelle premium, style studio.",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnail: "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1000&q=80",
    views: 2031,
    likes: 129,
    category: "Voyage",
    publishedAt: "2026-02-05",
  },
  {
    id: "4",
    title: "UI UX Dark Mode Masterclass",
    description: "Bonnes pratiques pour creer des interfaces fluides, elegantes et accessibles.",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    thumbnail: "https://images.unsplash.com/photo-1526378800651-c32d170fe6f8?auto=format&fit=crop&w=1000&q=80",
    views: 498,
    likes: 31,
    category: "Formation",
    publishedAt: "2026-02-11",
  },
];

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.videos)) {
    localStorage.setItem(STORAGE_KEYS.videos, JSON.stringify(DEFAULT_VIDEOS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.likes)) {
    localStorage.setItem(STORAGE_KEYS.likes, JSON.stringify({}));
  }
  if (!localStorage.getItem(STORAGE_KEYS.history)) {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify({}));
  }
  if (!localStorage.getItem(STORAGE_KEYS.visitorId)) {
    localStorage.setItem(STORAGE_KEYS.visitorId, createVisitorId());
  }
  if (!localStorage.getItem(STORAGE_KEYS.comments)) {
    localStorage.setItem(STORAGE_KEYS.comments, JSON.stringify({}));
  }
}

function createVisitorId() {
  return `visitor_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getVisitorId() {
  return localStorage.getItem(STORAGE_KEYS.visitorId) || "visitor_unknown";
}

function getVideos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.videos);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setVideos(videos) {
  localStorage.setItem(STORAGE_KEYS.videos, JSON.stringify(videos));
}

function getLikesMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.likes);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setLikesMap(map) {
  localStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(map));
}

function getHistoryMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setHistoryMap(map) {
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(map));
}

function getCommentsMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.comments);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function setCommentsMap(map) {
  localStorage.setItem(STORAGE_KEYS.comments, JSON.stringify(map));
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function setupLoader() {
  const loader = document.getElementById("loader");
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add("hide");
    setTimeout(() => loader.remove(), 450);
  }, 450);
}

function setupSidebarMobile() {
  const burger = document.getElementById("burgerBtn");
  const sidebar = document.getElementById("sidebar");
  if (!burger || !sidebar) return;

  burger.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (!sidebar.classList.contains("open")) return;
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    if (!sidebar.contains(target) && !burger.contains(target)) {
      sidebar.classList.remove("open");
    }
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Lecture de fichier impossible."));
    reader.readAsDataURL(file);
  });
}

function createVideoCard(video, index = 0) {
  const article = document.createElement("article");
  article.className = "video-card";
  article.style.animationDelay = `${Math.min(index * 0.06, 0.45)}s`;
  article.innerHTML = `
    <img src="${video.thumbnail}" alt="${video.title}" loading="lazy" />
    <div class="card-body">
      <h2 class="card-title">${video.title}</h2>
      <p class="meta">
        <span>${video.views} vues</span>
        <span>${video.likes} likes</span>
        <span>${formatDate(video.publishedAt)}</span>
      </p>
    </div>
  `;
  article.addEventListener("click", () => {
    location.href = `video.html?id=${encodeURIComponent(video.id)}`;
  });
  return article;
}

function renderVideoGrid(videos, gridId = "videosGrid", emptyId = "emptyState", query = "") {
  const grid = document.getElementById(gridId);
  const emptyState = document.getElementById(emptyId);
  if (!grid || !emptyState) return;

  const q = query.trim().toLowerCase();
  const filtered = videos.filter((v) => {
    return (
      v.title.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q) ||
      (v.category || "").toLowerCase().includes(q)
    );
  });

  grid.innerHTML = "";
  filtered.forEach((video, index) => {
    grid.appendChild(createVideoCard(video, index));
  });

  emptyState.classList.toggle("hidden", filtered.length > 0);
}

function initHomePage() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput) return;

  const params = new URLSearchParams(location.search);
  const initialQ = params.get("q") || "";
  if (initialQ) searchInput.value = initialQ;
  renderVideoGrid(getVideos(), "videosGrid", "emptyState", initialQ);
  searchInput.addEventListener("input", () => renderVideoGrid(getVideos(), "videosGrid", "emptyState", searchInput.value));
}

function incrementView(videoId) {
  const videos = getVideos();
  const index = videos.findIndex((v) => v.id === videoId);
  if (index === -1) return null;
  videos[index].views += 1;
  setVideos(videos);
  return videos[index];
}

function addHistoryEntry(video) {
  const visitorId = getVisitorId();
  const map = getHistoryMap();
  const list = Array.isArray(map[visitorId]) ? map[visitorId] : [];
  list.unshift({
    videoId: video.id,
    title: video.title,
    thumbnail: video.thumbnail,
    watchedAt: new Date().toISOString(),
  });

  map[visitorId] = list.slice(0, 200);
  setHistoryMap(map);
}

function initVideoPage() {
  const playerColumn = document.getElementById("playerColumn");
  const recommendations = document.getElementById("recommendations");
  const searchInput = document.getElementById("searchInput");
  if (!playerColumn || !recommendations) return;

  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const value = searchInput.value.trim();
      if (value) location.href = `index.html?q=${encodeURIComponent(value)}`;
    });
  }

  const params = new URLSearchParams(location.search);
  const videoId = params.get("id");
  const videos = getVideos();
  const video = videos.find((v) => v.id === videoId) || videos[0];

  if (!video) {
    playerColumn.innerHTML = "<p>Aucune video disponible.</p>";
    return;
  }

  const updated = incrementView(video.id) || video;
  addHistoryEntry(updated);

  let likesMap = getLikesMap();
  const liked = Boolean(likesMap[updated.id]);

  playerColumn.innerHTML = `
    <div class="video-player-wrap">
      <video id="mainVideo" controls src="${updated.videoUrl}" poster="${updated.thumbnail}"></video>
      <button class="btn fullscreen-btn" id="fullscreenBtn">Plein ecran</button>
    </div>
    <div class="player-meta">
      <h1>${updated.title}</h1>
      <div class="player-stats">
        <span>${updated.views} vues</span>
        <button class="btn like-btn ${liked ? "liked" : ""}" id="likeBtn">
          Like <span id="likesCount">${updated.likes}</span>
        </button>
      </div>
      <p class="description">${updated.description}</p>
      <section class="comments-section">
        <h2>Commentaires</h2>
        <form id="commentForm" class="comment-form">
          <input id="commentAuthor" type="text" placeholder="Ton nom (optionnel)" />
          <textarea id="commentInput" rows="3" placeholder="Ecris ton commentaire..." required></textarea>
          <button type="submit" class="btn">Publier</button>
        </form>
        <div id="commentsList" class="comments-list"></div>
      </section>
    </div>
  `;

  const likeBtn = document.getElementById("likeBtn");
  const likesCount = document.getElementById("likesCount");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const mainVideo = document.getElementById("mainVideo");
  const commentForm = document.getElementById("commentForm");
  const commentAuthor = document.getElementById("commentAuthor");
  const commentInput = document.getElementById("commentInput");
  const commentsList = document.getElementById("commentsList");

  const renderComments = () => {
    if (!commentsList) return;
    const map = getCommentsMap();
    const comments = Array.isArray(map[updated.id]) ? map[updated.id] : [];
    commentsList.innerHTML = "";

    if (comments.length === 0) {
      commentsList.innerHTML = `<p class="meta">Aucun commentaire pour le moment.</p>`;
      return;
    }

    comments.forEach((c) => {
      const item = document.createElement("article");
      item.className = "comment-item";
      const canDelete = c.authorId === getVisitorId();
      item.innerHTML = `
        <div class="comment-top">
          <h4>${c.author}</h4>
          ${canDelete ? `<button type="button" class="btn danger comment-delete-btn">Supprimer</button>` : ""}
        </div>
        <p>${c.message}</p>
        <span>${formatDateTime(c.createdAt)}</span>
      `;

      if (canDelete) {
        const delBtn = item.querySelector(".comment-delete-btn");
        if (delBtn) {
          delBtn.addEventListener("click", () => {
            const ok = confirm("Supprimer ce commentaire ?");
            if (!ok) return;
            const map = getCommentsMap();
            const list = Array.isArray(map[updated.id]) ? map[updated.id] : [];
            map[updated.id] = list.filter((x) => x.id !== c.id);
            setCommentsMap(map);
            renderComments();
          });
        }
      }

      commentsList.appendChild(item);
    });
  };

  if (likeBtn && likesCount) {
    likeBtn.addEventListener("click", () => {
      likesMap = getLikesMap();
      if (likesMap[updated.id]) return;

      const currentVideos = getVideos();
      const idx = currentVideos.findIndex((v) => v.id === updated.id);
      if (idx === -1) return;

      currentVideos[idx].likes += 1;
      setVideos(currentVideos);
      likesMap[updated.id] = true;
      setLikesMap(likesMap);
      likesCount.textContent = String(currentVideos[idx].likes);
      likeBtn.classList.add("liked");
    });
  }

  if (fullscreenBtn && mainVideo) {
    fullscreenBtn.addEventListener("click", () => {
      if (mainVideo.requestFullscreen) mainVideo.requestFullscreen();
    });
  }

  if (
    commentForm instanceof HTMLFormElement &&
    commentAuthor instanceof HTMLInputElement &&
    commentInput instanceof HTMLTextAreaElement
  ) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = commentInput.value.trim();
      if (!message) return;

      const map = getCommentsMap();
      const list = Array.isArray(map[updated.id]) ? map[updated.id] : [];
      list.unshift({
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        author: commentAuthor.value.trim() || "Utilisateur",
        authorId: getVisitorId(),
        message,
        createdAt: new Date().toISOString(),
      });
      map[updated.id] = list.slice(0, 200);
      setCommentsMap(map);
      commentInput.value = "";
      renderComments();
    });
  }

  const recos = videos.filter((v) => v.id !== updated.id);
  recommendations.innerHTML = recos
    .map((v) => {
      return `
        <a class="reco-item" href="video.html?id=${encodeURIComponent(v.id)}">
          <img src="${v.thumbnail}" alt="${v.title}" loading="lazy" />
          <div>
            <h3>${v.title}</h3>
            <p>${v.views} vues - ${formatDate(v.publishedAt)}</p>
          </div>
        </a>
      `;
    })
    .join("");

  renderComments();
}

function createAdminRow(video) {
  const row = document.createElement("div");
  row.className = "admin-row";
  row.innerHTML = `
    <img src="${video.thumbnail}" alt="${video.title}" />
    <div>
      <strong>${video.title}</strong>
      <p class="meta">${video.views} vues - ${video.likes} likes - ${formatDate(video.publishedAt)} - ${video.category || "General"}</p>
    </div>
    <div class="admin-actions">
      <button class="btn edit-btn">Modifier</button>
      <button class="btn danger delete-btn">Supprimer</button>
    </div>
  `;
  return row;
}

function initAdminPage() {
  const loginSection = document.getElementById("adminLogin");
  const panelSection = document.getElementById("adminPanel");
  const loginForm = document.getElementById("loginForm");
  const errorMsg = document.getElementById("loginError");
  const logoutBtn = document.getElementById("logoutBtn");
  const publishForm = document.getElementById("publishForm");
  const list = document.getElementById("adminVideosList");
  const adminStatus = document.getElementById("adminStatus");

  if (!loginSection || !panelSection || !loginForm || !errorMsg || !publishForm || !list || !logoutBtn) {
    return;
  }

  function setAdminStatus(message, isError = false) {
    if (!(adminStatus instanceof HTMLElement)) return;
    adminStatus.textContent = message;
    adminStatus.style.color = isError ? "#ff8fa2" : "";
  }

  function setSession(connected) {
    localStorage.setItem(STORAGE_KEYS.adminSession, connected ? "1" : "0");
  }

  function isConnected() {
    return localStorage.getItem(STORAGE_KEYS.adminSession) === "1";
  }

  function toggleViews() {
    const connected = isConnected();
    loginSection.classList.toggle("hidden", connected);
    panelSection.classList.toggle("hidden", !connected);
    logoutBtn.classList.toggle("hidden", !connected);
  }

  function renderAdminList() {
    const videos = getVideos();
    list.innerHTML = "";
    if (videos.length === 0) {
      const empty = document.createElement("p");
      empty.className = "meta";
      empty.textContent = "Aucune video publiee pour le moment.";
      list.appendChild(empty);
      return;
    }

    videos.forEach((video) => {
      const row = createAdminRow(video);
      const deleteBtn = row.querySelector(".delete-btn");
      const editBtn = row.querySelector(".edit-btn");

      if (deleteBtn) {
        deleteBtn.addEventListener("click", () => {
          const ok = confirm(`Supprimer la video \"${video.title}\" ?`);
          if (!ok) return;
          const current = getVideos().filter((v) => v.id !== video.id);
          setVideos(current);
          renderAdminList();
          setAdminStatus("Video supprimee.");
        });
      }

      if (editBtn) {
        editBtn.addEventListener("click", () => {
          const newTitle = prompt("Nouveau titre:", video.title);
          if (!newTitle) return;
          const newDescription = prompt("Nouvelle description:", video.description);
          if (!newDescription) return;
          const newCategory = prompt("Nouvelle categorie:", video.category || "General");
          if (!newCategory) return;

          const current = getVideos();
          const idx = current.findIndex((v) => v.id === video.id);
          if (idx === -1) return;
          current[idx].title = newTitle.trim();
          current[idx].description = newDescription.trim();
          current[idx].category = newCategory.trim() || "General";
          setVideos(current);
          renderAdminList();
          setAdminStatus("Video modifiee.");
        });
      }

      list.appendChild(row);
    });
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("adminPassword");
    if (!(input instanceof HTMLInputElement)) return;

    if (input.value.trim() === ADMIN_PASSWORD) {
      setSession(true);
      errorMsg.classList.add("hidden");
      input.value = "";
      toggleViews();
      renderAdminList();
      setAdminStatus("");
    } else {
      errorMsg.classList.remove("hidden");
    }
  });

  const passwordInput = document.getElementById("adminPassword");
  if (passwordInput instanceof HTMLInputElement) {
    passwordInput.addEventListener("input", () => errorMsg.classList.add("hidden"));
  }

  logoutBtn.addEventListener("click", () => {
    setSession(false);
    toggleViews();
    setAdminStatus("");
  });

  publishForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const titleInput = document.getElementById("titleInput");
    const descriptionInput = document.getElementById("descriptionInput");
    const categorySelect = document.getElementById("categorySelect");
    const customCategoryInput = document.getElementById("customCategoryInput");
    const videoUrlInput = document.getElementById("videoUrlInput");
    const videoFileInput = document.getElementById("videoFileInput");
    const thumbnailInput = document.getElementById("thumbnailInput");
    const thumbnailFileInput = document.getElementById("thumbnailFileInput");
    const publishBtn = publishForm.querySelector("button[type='submit']");

    if (
      !(titleInput instanceof HTMLInputElement) ||
      !(descriptionInput instanceof HTMLTextAreaElement) ||
      !(categorySelect instanceof HTMLSelectElement) ||
      !(customCategoryInput instanceof HTMLInputElement) ||
      !(videoUrlInput instanceof HTMLInputElement) ||
      !(videoFileInput instanceof HTMLInputElement) ||
      !(thumbnailInput instanceof HTMLInputElement) ||
      !(thumbnailFileInput instanceof HTMLInputElement)
    ) {
      return;
    }

    if (publishBtn instanceof HTMLButtonElement) {
      publishBtn.disabled = true;
      publishBtn.style.opacity = "0.7";
      publishBtn.textContent = "Publication...";
    }

    let videoSource = videoUrlInput.value.trim();
    let thumbnailSource = thumbnailInput.value.trim();

    const videoFile = videoFileInput.files && videoFileInput.files[0] ? videoFileInput.files[0] : null;
    const thumbFile = thumbnailFileInput.files && thumbnailFileInput.files[0] ? thumbnailFileInput.files[0] : null;

    try {
      if (!videoSource && videoFile) {
        videoSource = await readFileAsDataUrl(videoFile);
      }
      if (!thumbnailSource && thumbFile) {
        thumbnailSource = await readFileAsDataUrl(thumbFile);
      }
    } catch {
      setAdminStatus("Erreur lors du televersement des fichiers.", true);
      if (publishBtn instanceof HTMLButtonElement) {
        publishBtn.disabled = false;
        publishBtn.style.opacity = "";
        publishBtn.textContent = "Publier";
      }
      return;
    }

    if (!videoSource || !thumbnailSource) {
      setAdminStatus("Ajoute soit URL soit fichier pour la video et la miniature.", true);
      if (publishBtn instanceof HTMLButtonElement) {
        publishBtn.disabled = false;
        publishBtn.style.opacity = "";
        publishBtn.textContent = "Publier";
      }
      return;
    }

    if (!categorySelect.value) {
      setAdminStatus("Choisis une categorie.", true);
      if (publishBtn instanceof HTMLButtonElement) {
        publishBtn.disabled = false;
        publishBtn.style.opacity = "";
        publishBtn.textContent = "Publier";
      }
      return;
    }

    if (categorySelect.value === "Autre" && !customCategoryInput.value.trim()) {
      setAdminStatus("Ecris une categorie personnalisee.", true);
      if (publishBtn instanceof HTMLButtonElement) {
        publishBtn.disabled = false;
        publishBtn.style.opacity = "";
        publishBtn.textContent = "Publier";
      }
      return;
    }

    const newVideo = {
      id: String(Date.now()),
      title: titleInput.value.trim(),
      description: descriptionInput.value.trim(),
      videoUrl: videoSource,
      thumbnail: thumbnailSource,
      views: 0,
      likes: 0,
      category:
        categorySelect.value === "Autre"
          ? (customCategoryInput.value.trim() || "General")
          : categorySelect.value,
      publishedAt: new Date().toISOString().slice(0, 10),
    };

    if (!newVideo.title || !newVideo.description) {
      setAdminStatus("Titre et description sont obligatoires.", true);
      if (publishBtn instanceof HTMLButtonElement) {
        publishBtn.disabled = false;
        publishBtn.style.opacity = "";
        publishBtn.textContent = "Publier";
      }
      return;
    }

    const videos = getVideos();
    videos.unshift(newVideo);
    setVideos(videos);
    publishForm.reset();
    customCategoryInput.classList.add("hidden");
    renderAdminList();
    setAdminStatus("Video publiee avec succes.");

    if (publishBtn instanceof HTMLButtonElement) {
      publishBtn.disabled = false;
      publishBtn.style.opacity = "";
      publishBtn.textContent = "Publier";
    }
  });

  toggleViews();
  const categorySelect = document.getElementById("categorySelect");
  const customCategoryInput = document.getElementById("customCategoryInput");
  if (categorySelect instanceof HTMLSelectElement && customCategoryInput instanceof HTMLInputElement) {
    categorySelect.addEventListener("change", () => {
      const custom = categorySelect.value === "Autre";
      customCategoryInput.classList.toggle("hidden", !custom);
      if (!custom) customCategoryInput.value = "";
    });
  }
  if (isConnected()) renderAdminList();
}

function initTrendsPage() {
  const searchInput = document.getElementById("searchInput");
  const getSorted = () => [...getVideos()].sort((a, b) => b.views - a.views);

  renderVideoGrid(getSorted());
  if (searchInput) {
    searchInput.addEventListener("input", () => renderVideoGrid(getSorted(), "videosGrid", "emptyState", searchInput.value));
  }
}

function initSubscriptionsPage() {
  const searchInput = document.getElementById("searchInput");
  const likesMap = getLikesMap();

  const getLiked = () => getVideos().filter((v) => Boolean(likesMap[v.id]));
  renderVideoGrid(getLiked());
  if (searchInput) {
    searchInput.addEventListener("input", () => renderVideoGrid(getLiked(), "videosGrid", "emptyState", searchInput.value));
  }
}

function groupByCategory(videos) {
  return videos.reduce((acc, video) => {
    const name = (video.category || "General").trim();
    if (!acc[name]) acc[name] = [];
    acc[name].push(video);
    return acc;
  }, {});
}

function initCategoriesPage() {
  const filters = document.getElementById("categoryFilters");
  const wrap = document.getElementById("categoriesWrap");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  if (!wrap || !emptyState || !filters) return;

  let selectedCategory = "Toutes";

  const render = (term = "") => {
    const videos = getVideos();
    const grouped = groupByCategory(videos);
    const allCategories = Array.from(new Set([...ADMIN_CATEGORY_CHOICES, ...Object.keys(grouped)])).sort((a, b) =>
      a.localeCompare(b)
    );
    const q = term.trim().toLowerCase();
    const categories = allCategories.filter((key) => {
      const matchesSearch = key.toLowerCase().includes(q);
      const matchesSelected = selectedCategory === "Toutes" || key === selectedCategory;
      return matchesSearch && matchesSelected;
    });

    wrap.innerHTML = "";
    categories.forEach((name) => {
      const section = document.createElement("section");
      section.className = "category-block";
      const pageLink = CATEGORY_PAGE_MAP[name] || "#";
      section.innerHTML = `<h2 class="section-subtitle"><a href="${pageLink}">${name}</a></h2><div class="videos-grid"></div>`;

      const grid = section.querySelector(".videos-grid");
      if (grid) {
        const categoryVideos = grouped[name] || [];
        categoryVideos.forEach((video, index) => {
          grid.appendChild(createVideoCard(video, index));
        });
        if (categoryVideos.length === 0) {
          const empty = document.createElement("p");
          empty.className = "meta";
          empty.textContent = "Aucune video dans cette categorie pour le moment.";
          grid.appendChild(empty);
        }
      }

      wrap.appendChild(section);
    });

    emptyState.classList.toggle("hidden", categories.length > 0);

    filters.innerHTML = "";
    const chips = ["Toutes", ...allCategories];
    chips.forEach((name) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `category-chip ${selectedCategory === name ? "active" : ""}`;
      btn.textContent = name;
      btn.addEventListener("click", () => {
        if (name !== "Toutes" && CATEGORY_PAGE_MAP[name]) {
          location.href = CATEGORY_PAGE_MAP[name];
          return;
        }
        selectedCategory = name;
        render(searchInput ? searchInput.value : "");
      });
      filters.appendChild(btn);
    });
  };

  render();
  if (searchInput) searchInput.addEventListener("input", () => render(searchInput.value));
}

function initSingleCategoryPage() {
  const searchInput = document.getElementById("searchInput");
  const title = document.getElementById("categoryPageTitle");
  const bodyCategory = document.body.dataset.category || "";
  const category = bodyCategory.trim();
  if (!category || !title) return;

  title.textContent = `Categorie: ${category}`;
  const getVideosByCategory = () =>
    getVideos().filter((v) => (v.category || "General").trim().toLowerCase() === category.toLowerCase());

  renderVideoGrid(getVideosByCategory(), "videosGrid", "emptyState");
  if (searchInput) {
    searchInput.addEventListener("input", () =>
      renderVideoGrid(getVideosByCategory(), "videosGrid", "emptyState", searchInput.value)
    );
  }
}

function initHistoryPage() {
  const list = document.getElementById("historyList");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearHistoryBtn");
  if (!list || !emptyState || !searchInput || !clearBtn) return;

  const visitorId = getVisitorId();

  const render = (query = "") => {
    const map = getHistoryMap();
    const entries = Array.isArray(map[visitorId]) ? map[visitorId] : [];
    const q = query.trim().toLowerCase();
    const filtered = entries.filter((entry) => entry.title.toLowerCase().includes(q));

    list.innerHTML = "";

    filtered.forEach((entry) => {
      const item = document.createElement("a");
      item.className = "history-item";
      item.href = `video.html?id=${encodeURIComponent(entry.videoId)}`;
      item.innerHTML = `
        <img src="${entry.thumbnail}" alt="${entry.title}" loading="lazy" />
        <div>
          <h3>${entry.title}</h3>
          <p>Regarde le ${formatDateTime(entry.watchedAt)}</p>
        </div>
      `;
      list.appendChild(item);
    });

    emptyState.classList.toggle("hidden", filtered.length > 0);
  };

  clearBtn.addEventListener("click", () => {
    const map = getHistoryMap();
    map[visitorId] = [];
    setHistoryMap(map);
    render(searchInput.value);
  });

  searchInput.addEventListener("input", () => render(searchInput.value));
  render();
}

function init() {
  initStorage();
  setupLoader();
  setupSidebarMobile();

  const page = document.body.dataset.page;
  if (page === "home") initHomePage();
  if (page === "video") initVideoPage();
  if (page === "admin") initAdminPage();
  if (page === "trends") initTrendsPage();
  if (page === "subscriptions") initSubscriptionsPage();
  if (page === "categories") initCategoriesPage();
  if (page === "category") initSingleCategoryPage();
  if (page === "history") initHistoryPage();
}

document.addEventListener("DOMContentLoaded", init);



