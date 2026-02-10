(function () {
  "use strict";

  // ── DOM References ──────────────────────────────────
  var grid = document.getElementById("recipeGrid");
  var pillsContainer = document.getElementById("pillsSection");
  var recipeCount = document.getElementById("recipeCount");
  var emptyState = document.getElementById("emptyState");
  var searchInput = document.getElementById("searchInput");
  var heroSection = document.getElementById("heroSection");
  var gridSection = document.getElementById("gridSection");
  var detailSection = document.getElementById("detailSection");
  var detailImg = document.getElementById("detailImg");
  var detailTitle = document.getElementById("detailTitle");
  var detailInfo = document.getElementById("detailInfo");
  var ingredientList = document.getElementById("ingredientList");
  var stepsList = document.getElementById("stepsList");
  var backBtn = document.getElementById("backBtn");
  var loadingOverlay = document.getElementById("loading");
  var detailHeartBtn = document.getElementById("detailHeartBtn");
  var detailHeartLabel = document.getElementById("detailHeartLabel");
  var commentInput = document.getElementById("commentInput");
  var commentSubmitBtn = document.getElementById("commentSubmitBtn");
  var commentList = document.getElementById("commentList");
  var feedbackForm = document.getElementById("feedbackForm");
  var feedbackThanks = document.getElementById("feedbackThanks");
  var feedbackSection = document.getElementById("feedbackSection");

  // ── State ───────────────────────────────────────────
  var allRecipes = [];
  var activeMode = "all";
  var searchQuery = "";

  // ── SVG Icons (inline for performance) ──────────────
  var icons = {
    clock: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>',
    fire: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"/></svg>',
    users: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>',
    bolt: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"/></svg>',
    play: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z"/></svg>',
    heartOutline: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="heart-outline"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/></svg>',
    heartFilled: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="heart-filled"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001Z"/></svg>'
  };

  // ── Mode label mapping ──────────────────────────────
  var modeLabels = {};

  // ── Helpers ─────────────────────────────────────────
  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function showLoading() { loadingOverlay.classList.add("visible"); }
  function hideLoading() { loadingOverlay.classList.remove("visible"); }

  // ── Ingredient Checklist (localStorage) ─────────────
  function getCheckedIngredients(recipeId) {
    try {
      var data = localStorage.getItem("flavour_checked_" + recipeId);
      if (!data) {
        // Migration: check old key
        var old = localStorage.getItem("anda_checked_" + recipeId);
        if (old) {
          localStorage.setItem("flavour_checked_" + recipeId, old);
          localStorage.removeItem("anda_checked_" + recipeId);
          return JSON.parse(old);
        }
      }
      return data ? JSON.parse(data) : {};
    } catch (e) { return {}; }
  }

  function saveCheckedIngredients(recipeId, checked) {
    try {
      localStorage.setItem("flavour_checked_" + recipeId, JSON.stringify(checked));
    } catch (e) {}
  }

  // ── Likes (localStorage) ────────────────────────────
  function getLikes() {
    try {
      var data = localStorage.getItem("flavour_likes");
      return data ? JSON.parse(data) : {};
    } catch (e) { return {}; }
  }

  function saveLikes(likes) {
    try { localStorage.setItem("flavour_likes", JSON.stringify(likes)); }
    catch (e) {}
  }

  function isLiked(recipeId) {
    return !!getLikes()[recipeId];
  }

  function toggleLike(recipeId) {
    var likes = getLikes();
    if (likes[recipeId]) {
      delete likes[recipeId];
    } else {
      likes[recipeId] = true;
    }
    saveLikes(likes);
    return !!likes[recipeId];
  }

  // ── Comments (localStorage) ─────────────────────────
  function getComments(recipeId) {
    try {
      var data = localStorage.getItem("flavour_comments_" + recipeId);
      return data ? JSON.parse(data) : [];
    } catch (e) { return []; }
  }

  function addComment(recipeId, text) {
    var comments = getComments(recipeId);
    comments.push({ text: text, timestamp: new Date().toISOString() });
    try {
      localStorage.setItem("flavour_comments_" + recipeId, JSON.stringify(comments));
    } catch (e) {}
    return comments;
  }

  function renderComments(recipeId) {
    var comments = getComments(recipeId);
    commentList.innerHTML = "";
    if (comments.length === 0) {
      commentList.innerHTML = '<li class="no-comments">No comments yet. Be the first!</li>';
      return;
    }
    comments.forEach(function (c) {
      var li = document.createElement("li");
      li.className = "comment-item";
      var date = new Date(c.timestamp);
      var timeStr = date.toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
      li.innerHTML =
        '<p class="comment-text">' + escapeHtml(c.text) + '</p>' +
        '<span class="comment-time">' + timeStr + '</span>';
      commentList.appendChild(li);
    });
  }

  // ── Feedback (localStorage) ─────────────────────────
  function saveFeedback(name, email, message) {
    try {
      var existing = localStorage.getItem("flavour_feedback");
      var feedbacks = existing ? JSON.parse(existing) : [];
      feedbacks.push({
        name: name, email: email, message: message,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem("flavour_feedback", JSON.stringify(feedbacks));
    } catch (e) {}
  }

  // ── Load Data ───────────────────────────────────────
  function init() {
    showLoading();

    // Use embedded data (data.js) if available, otherwise fall back to API
    if (typeof RECIPE_DATA !== "undefined") {
      loadData(RECIPE_DATA.modes, RECIPE_DATA.recipes);
    } else {
      Promise.all([
        fetch("/api/modes").then(function (r) { return r.json(); }),
        fetch("/api/recipes").then(function (r) { return r.json(); })
      ])
        .then(function (results) { loadData(results[0], results[1]); })
        .catch(function () {
          hideLoading();
          grid.innerHTML = '<div class="empty-state"><p>Could not load recipes.</p></div>';
        });
    }
  }

  function loadData(modes, recipes) {
    allRecipes = recipes;
    modes.forEach(function (m) { modeLabels[m.id] = m.label; });
    modes.forEach(function (m) {
      var btn = document.createElement("button");
      btn.className = "pill";
      btn.textContent = m.label;
      btn.setAttribute("data-mode", m.id);
      pillsContainer.appendChild(btn);
    });
    renderGrid();
    hideLoading();
  }

  // ── Filter recipes ──────────────────────────────────
  function getFilteredRecipes() {
    return allRecipes.filter(function (r) {
      var matchesMode = activeMode === "all" || r.mode === activeMode;
      var matchesSearch = !searchQuery ||
        r.name.toLowerCase().indexOf(searchQuery) !== -1 ||
        r.ingredients.some(function (ing) { return ing.toLowerCase().indexOf(searchQuery) !== -1; });
      return matchesMode && matchesSearch;
    });
  }

  // ── Render Grid ─────────────────────────────────────
  function renderGrid() {
    var filtered = getFilteredRecipes();
    grid.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.style.display = "block";
      recipeCount.textContent = "";
      return;
    }

    emptyState.style.display = "none";
    recipeCount.textContent = filtered.length + " recipe" + (filtered.length !== 1 ? "s" : "");

    filtered.forEach(function (recipe) {
      var card = document.createElement("div");
      card.className = "card";
      card.setAttribute("data-id", recipe.id);
      var ytBadge = recipe.youtube ? '<div class="card-yt-badge">' + icons.play + '</div>' : '';
      var liked = isLiked(recipe.id);
      var heartHtml = '<button class="card-heart" data-heart-id="' + recipe.id + '" aria-label="Like">' +
        (liked ? icons.heartFilled : icons.heartOutline) + '</button>';
      card.innerHTML =
        '<div class="card-img-wrap">' +
          '<img src="' + escapeHtml(recipe.image) + '" alt="' + escapeHtml(recipe.name) + '" loading="lazy">' +
          '<div class="card-badge">' + escapeHtml(modeLabels[recipe.mode] || recipe.mode) + '</div>' +
          ytBadge +
          heartHtml +
        '</div>' +
        '<div class="card-body">' +
          '<h3 class="card-title">' + escapeHtml(recipe.name) + '</h3>' +
          '<div class="card-meta">' +
            '<span>' + icons.clock + ' ' + escapeHtml(recipe.prepTime) + ' prep</span>' +
            '<span>' + icons.fire + ' ' + escapeHtml(recipe.cookTime) + '</span>' +
            '<span>' + icons.bolt + ' ' + escapeHtml(recipe.difficulty) + '</span>' +
          '</div>' +
        '</div>';
      grid.appendChild(card);
    });
  }

  // ── Show Detail View ────────────────────────────────
  function showDetail(recipeId) {
    var recipe = allRecipes.find(function (r) { return r.id === recipeId; });
    if (!recipe) return;

    heroSection.style.display = "none";
    pillsContainer.style.display = "none";
    gridSection.style.display = "none";
    feedbackSection.style.display = "none";
    detailSection.classList.add("visible");
    window.scrollTo({ top: 0 });

    detailImg.src = recipe.image;
    detailImg.alt = recipe.name;
    detailTitle.textContent = recipe.name;

    var ytButton = recipe.youtube
      ? '<a href="' + escapeHtml(recipe.youtube) + '" target="_blank" rel="noopener" class="yt-btn">' + icons.play + ' Watch on YouTube</a>'
      : '';
    detailInfo.innerHTML =
      '<div class="info-chip">' + icons.clock + '<span><span class="label">Prep</span>' + escapeHtml(recipe.prepTime) + '</span></div>' +
      '<div class="info-chip">' + icons.fire + '<span><span class="label">Cook</span>' + escapeHtml(recipe.cookTime) + '</span></div>' +
      '<div class="info-chip">' + icons.users + '<span><span class="label">Serves</span>' + recipe.servings + '</span></div>' +
      '<div class="info-chip">' + icons.bolt + '<span>' + escapeHtml(recipe.difficulty) + '</span></div>' +
      ytButton;

    // Heart button in detail view
    var liked = isLiked(recipe.id);
    detailHeartBtn.innerHTML = liked ? icons.heartFilled : icons.heartOutline;
    detailHeartBtn.setAttribute("data-heart-id", recipe.id);
    detailHeartLabel.textContent = liked ? "You liked this!" : "Like this recipe";

    // Ingredients checklist
    var checked = getCheckedIngredients(recipe.id);
    ingredientList.innerHTML = "";
    recipe.ingredients.forEach(function (ing, idx) {
      var li = document.createElement("li");
      var isChecked = !!checked[idx];
      if (isChecked) li.className = "checked";

      var cb = document.createElement("div");
      cb.className = "checkbox" + (isChecked ? " checked" : "");
      cb.setAttribute("data-recipe", recipe.id);
      cb.setAttribute("data-idx", idx);

      var text = document.createElement("span");
      text.className = "ingredient-text";
      text.textContent = ing;

      li.appendChild(cb);
      li.appendChild(text);
      ingredientList.appendChild(li);
    });

    // Steps
    stepsList.innerHTML = "";
    var steps = recipe.steps || [recipe.instructions || ""];
    steps.forEach(function (stepText, idx) {
      var step = document.createElement("div");
      step.className = "step";
      step.innerHTML =
        '<div class="step-number">' + (idx + 1) + '</div>' +
        '<p class="step-text">' + escapeHtml(stepText) + '</p>';
      stepsList.appendChild(step);
    });

    // Comments
    renderComments(recipe.id);
  }

  // ── Show Grid View ──────────────────────────────────
  function showGrid() {
    detailSection.classList.remove("visible");
    heroSection.style.display = "";
    pillsContainer.style.display = "";
    gridSection.style.display = "";
    feedbackSection.style.display = "";
    window.scrollTo({ top: 0 });
  }

  // ── Event Listeners ─────────────────────────────────

  // Category pills
  pillsContainer.addEventListener("click", function (e) {
    var pill = e.target.closest(".pill");
    if (!pill) return;
    var pills = pillsContainer.querySelectorAll(".pill");
    pills.forEach(function (p) { p.classList.remove("active"); });
    pill.classList.add("active");
    activeMode = pill.getAttribute("data-mode");
    renderGrid();
  });

  // Card clicks (handle heart separately)
  grid.addEventListener("click", function (e) {
    // Heart button click
    var heartBtn = e.target.closest(".card-heart");
    if (heartBtn) {
      e.stopPropagation();
      var heartId = parseInt(heartBtn.getAttribute("data-heart-id"), 10);
      var nowLiked = toggleLike(heartId);
      heartBtn.innerHTML = nowLiked ? icons.heartFilled : icons.heartOutline;
      return;
    }
    // Card click
    var card = e.target.closest(".card");
    if (!card) return;
    var id = parseInt(card.getAttribute("data-id"), 10);
    showDetail(id);
  });

  // Back button
  backBtn.addEventListener("click", showGrid);

  // Ingredient checkbox
  ingredientList.addEventListener("click", function (e) {
    var cb = e.target.closest(".checkbox");
    if (!cb) return;
    var recipeId = parseInt(cb.getAttribute("data-recipe"), 10);
    var idx = parseInt(cb.getAttribute("data-idx"), 10);
    var li = cb.parentElement;
    var checked = getCheckedIngredients(recipeId);
    if (checked[idx]) {
      delete checked[idx];
      cb.classList.remove("checked");
      li.classList.remove("checked");
    } else {
      checked[idx] = true;
      cb.classList.add("checked");
      li.classList.add("checked");
    }
    saveCheckedIngredients(recipeId, checked);
  });

  // Search (debounced)
  var searchTimeout;
  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(function () {
      searchQuery = searchInput.value.trim().toLowerCase();
      renderGrid();
    }, 250);
  });

  // Detail heart button
  detailHeartBtn.addEventListener("click", function () {
    var recipeId = parseInt(detailHeartBtn.getAttribute("data-heart-id"), 10);
    var nowLiked = toggleLike(recipeId);
    detailHeartBtn.innerHTML = nowLiked ? icons.heartFilled : icons.heartOutline;
    detailHeartLabel.textContent = nowLiked ? "You liked this!" : "Like this recipe";
  });

  // Comment submit
  commentSubmitBtn.addEventListener("click", function () {
    var recipeId = parseInt(detailHeartBtn.getAttribute("data-heart-id"), 10);
    var text = commentInput.value.trim();
    if (!text) return;
    addComment(recipeId, text);
    commentInput.value = "";
    renderComments(recipeId);
  });

  // Submit comment on Enter
  commentInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      commentSubmitBtn.click();
    }
  });

  // Feedback form
  feedbackForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("feedbackName").value.trim();
    var email = document.getElementById("feedbackEmail").value.trim();
    var message = document.getElementById("feedbackMessage").value.trim();
    if (!name || !message) return;
    saveFeedback(name, email, message);
    feedbackForm.style.display = "none";
    feedbackThanks.classList.add("visible");
  });

  // ── Start ───────────────────────────────────────────
  init();
})();
