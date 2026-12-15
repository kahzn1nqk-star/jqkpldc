(() => {
  const DATA = window.PLDC_DATA;
  const STORAGE_KEY = "pldc_study_progress_v1";

  const defaultState = {
    completedChapters: [],
    masteredCards: [],
    bestQuizScore: null,
    darkMode: false
  };

  let state = loadState();
  let currentView = "dashboard";
  let currentChapterId = 1;

  // Flashcard session state
  let fcFilter = "all";
  let fcDeck = [];
  let fcIndex = 0;
  let fcFlipped = false;

  // Quiz session state
  let quizMode = "all";
  let quizQuestions = [];
  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let quizFinished = false;

  const mainContent = document.getElementById("mainContent");
  const chapterNavList = document.getElementById("chapterNavList");
  const topProgressPill = document.getElementById("topProgressPill");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateProgressUI();
  }

  function applyTheme() {
    document.body.classList.toggle("dark", state.darkMode);
    themeToggleBtn.textContent = state.darkMode ? "☀️" : "🌙";
  }

  function updateProgressUI() {
    const done = state.completedChapters.length;
    topProgressPill.textContent = `${done}/${DATA.chapters.length} chương`;
    renderSidebarChapters();
  }

  function renderSidebarChapters() {
    chapterNavList.innerHTML = DATA.chapters
      .map((ch) => {
        const isDone = state.completedChapters.includes(ch.id);
        const isActive = currentView === "chapter" && currentChapterId === ch.id;
        return `
          <button class="nav-item ${isActive ? "active" : ""}" data-chapter="${ch.id}">
            <span>📘</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ch.shortTitle}</span>
            ${isDone ? '<span class="chap-badge">✓</span>' : ""}
          </button>
        `;
      })
      .join("");

    chapterNavList.querySelectorAll("[data-chapter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentView = "chapter";
        currentChapterId = Number(btn.dataset.chapter);
        searchInput.value = "";
        clearSearchBtn.hidden = true;
        closeMobileSidebar();
        render();
      });
    });
  }

  function setActiveNav() {
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === currentView);
    });
    renderSidebarChapters();
  }

  function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
  }

  // ---------- Views ----------
  function renderDashboard() {
    const doneCount = state.completedChapters.length;
    const pct = Math.round((doneCount / DATA.chapters.length) * 100);
    const masteredCount = state.masteredCards.length;

    mainContent.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Ôn Tập Pháp Luật Đại Cương</h1>
          <p class="page-subtitle">Tổng hợp trọn bộ 7 chương từ slide bài giảng • Flashcards • Trắc nghiệm • Tình huống</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-primary" id="dashStartQuiz">📝 Thi thử ngay</button>
          <button class="btn-secondary" id="dashStartCards">🗂️ Luyện Flashcards</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Tiến độ lý thuyết</div>
          <div class="stat-value">${doneCount}/${DATA.chapters.length} chương (${pct}%)</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Flashcards đã thuộc</div>
          <div class="stat-value">${masteredCount}/${DATA.flashcards.length} thẻ</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Điểm trắc nghiệm cao nhất</div>
          <div class="stat-value">${state.bestQuizScore !== null ? state.bestQuizScore + "%" : "Chưa thi"}</div>
        </div>
      </div>

      <div class="card">
        <h3>🎯 Trọng tâm ôn thi nhanh</h3>
        <ul>
          <li><strong>Chương 2 &amp; 3:</strong> 5 đặc trưng Nhà nước, Quân chủ vs Cộng hòa, Đơn nhất vs Liên bang; vị trí &amp; văn bản của Quốc hội, Chủ tịch nước, Chính phủ, TAND, VKSND.</li>
          <li><strong>Chương 4:</strong> Cấu trúc QPPL (Giả định – Quy định – Chế tài), NLPL vs NLHV, 4 loại lỗi (Cố ý trực tiếp/gián tiếp, Vô ý quá tự tin/cẩu thả).</li>
          <li><strong>Chương 5:</strong> Bảng so sánh <em>Common Law</em> (Án lệ, tranh tụng) và <em>Civil Law</em> (Luật thành văn, thẩm vấn).</li>
          <li><strong>Chương 6:</strong> 4 mức tội phạm, độ tuổi TNHS (14 và 16), hàng thừa kế, thừa kế thế vị và người hưởng 2/3 suất không phụ thuộc di chúc.</li>
          <li><strong>Chương 7:</strong> Thời hạn bảo hộ Sáng chế (20 năm), Giải pháp hữu ích (10 năm), Kiểu dáng CN (5 năm x 3), Nhãn hiệu (10 năm gia hạn vô hạn), Giống cây trồng (20/25 năm).</li>
        </ul>
      </div>

      <h2 style="font-size:1.15rem;margin:20px 0 12px;">Danh sách 7 Chương ôn tập</h2>
      <div class="chapter-grid">
        ${DATA.chapters
          .map((ch) => {
            const done = state.completedChapters.includes(ch.id);
            return `
              <div class="chapter-card" data-open-chap="${ch.id}">
                <div class="chapter-card-top">
                  <span>Chương ${ch.id}</span>
                  <span class="tag ${done ? "done" : ""}">${done ? "✓ Đã ôn" : "Chưa ôn"}</span>
                </div>
                <div style="font-weight:700;font-size:1rem;">${ch.title.replace(/^Chương \d+:\s*/, "")}</div>
                <div style="font-size:0.86rem;color:var(--text-muted);">${ch.summary}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("dashStartQuiz").onclick = () => {
      currentView = "quiz";
      startQuiz("all");
      render();
    };
    document.getElementById("dashStartCards").onclick = () => {
      currentView = "flashcards";
      buildDeck();
      render();
    };
    mainContent.querySelectorAll("[data-open-chap]").forEach((card) => {
      card.onclick = () => {
        currentView = "chapter";
        currentChapterId = Number(card.dataset.openChap);
        render();
      };
    });
  }

  function renderChapter() {
    const ch = DATA.chapters.find((c) => c.id === currentChapterId) || DATA.chapters[0];
    const isDone = state.completedChapters.includes(ch.id);
    const prevChap = DATA.chapters.find((c) => c.id === ch.id - 1);
    const nextChap = DATA.chapters.find((c) => c.id === ch.id + 1);

    mainContent.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${ch.title}</h1>
          <p class="page-subtitle">${ch.summary}</p>
        </div>
        <button class="${isDone ? "btn-success" : "btn-primary"}" id="toggleChapDoneBtn">
          ${isDone ? "✓ Đã hoàn thành chương này" : "Đánh dấu đã ôn xong"}
        </button>
      </div>

      ${ch.sections
        .map(
          (sec) => `
        <div class="card">
          <h3>${sec.heading}</h3>
          ${sec.html}
        </div>
      `
        )
        .join("")}

      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:20px;flex-wrap:wrap;">
        <div>
          ${prevChap ? `<button class="btn-secondary" id="prevChapBtn">← ${prevChap.shortTitle}</button>` : ""}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-secondary" id="chapQuizBtn">📝 Làm trắc nghiệm Chương ${ch.id}</button>
          ${nextChap ? `<button class="btn-primary" id="nextChapBtn">${nextChap.shortTitle} →</button>` : ""}
        </div>
      </div>
    `;

    document.getElementById("toggleChapDoneBtn").onclick = () => {
      if (isDone) {
        state.completedChapters = state.completedChapters.filter((id) => id !== ch.id);
      } else {
        state.completedChapters.push(ch.id);
      }
      saveState();
      renderChapter();
    };

    if (prevChap) {
      document.getElementById("prevChapBtn").onclick = () => {
        currentChapterId = prevChap.id;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    }
    if (nextChap) {
      document.getElementById("nextChapBtn").onclick = () => {
        currentChapterId = nextChap.id;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    }
    document.getElementById("chapQuizBtn").onclick = () => {
      currentView = "quiz";
      startQuiz(String(ch.id));
      render();
    };
  }

  // ---------- Flashcards ----------
  function buildDeck() {
    fcDeck = DATA.flashcards
      .map((c, idx) => ({ ...c, id: idx }))
      .filter((c) => fcFilter === "all" || c.chap === Number(fcFilter));
    fcIndex = 0;
    fcFlipped = false;
  }

  function renderFlashcards() {
    if (!fcDeck.length) buildDeck();
    const card = fcDeck[fcIndex];
    const isMastered = card && state.masteredCards.includes(card.id);

    mainContent.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Flashcards Ghi Nhớ</h1>
          <p class="page-subtitle">Nhấn vào thẻ để lật xem đáp án • Đánh dấu thẻ đã thuộc</p>
        </div>
      </div>

      <div class="flashcard-controls">
        <select class="select-input" id="fcChapFilter">
          <option value="all" ${fcFilter === "all" ? "selected" : ""}>Tất cả các chương (${DATA.flashcards.length} thẻ)</option>
          ${DATA.chapters
            .map(
              (ch) => `<option value="${ch.id}" ${fcFilter === String(ch.id) ? "selected" : ""}>${ch.shortTitle}</option>`
            )
            .join("")}
        </select>
        <button class="btn-secondary" id="fcShuffleBtn">🔀 Xáo trộn</button>
        <span class="tag">${fcIndex + 1} / ${fcDeck.length}</span>
      </div>

      ${
        card
          ? `
        <div class="flashcard-stage">
          <div class="flashcard ${fcFlipped ? "flipped" : ""}" id="flashcardEl">
            <div class="flashcard-face">
              <div class="flashcard-meta">
                <span>Chương ${card.chap}</span>
                <span>${isMastered ? "✓ Đã thuộc" : "Chưa thuộc"}</span>
              </div>
              <div class="flashcard-q">${card.q}</div>
              <div style="margin-top:14px;font-size:0.8rem;color:var(--text-muted);">Nhấn để xem đáp án</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="flashcard-meta">
                <span>Đáp án</span>
                <span>Chương ${card.chap}</span>
              </div>
              <div class="flashcard-a">${card.a}</div>
            </div>
          </div>
        </div>

        <div class="flashcard-actions">
          <button class="btn-secondary" id="fcPrevBtn">← Thẻ trước</button>
          <button class="${isMastered ? "btn-success" : "btn-primary"}" id="fcMasterBtn">
            ${isMastered ? "✓ Đã thuộc (Bỏ đánh dấu)" : "✓ Đánh dấu đã thuộc"}
          </button>
          <button class="btn-secondary" id="fcNextBtn">Thẻ tiếp →</button>
        </div>
      `
          : '<div class="card">Không có thẻ nào trong bộ lọc này.</div>'
      }
    `;

    document.getElementById("fcChapFilter").onchange = (e) => {
      fcFilter = e.target.value;
      buildDeck();
      renderFlashcards();
    };
    document.getElementById("fcShuffleBtn").onclick = () => {
      fcDeck.sort(() => Math.random() - 0.5);
      fcIndex = 0;
      fcFlipped = false;
      renderFlashcards();
    };

    if (card) {
      document.getElementById("flashcardEl").onclick = () => {
        fcFlipped = !fcFlipped;
        document.getElementById("flashcardEl").classList.toggle("flipped", fcFlipped);
      };
      document.getElementById("fcPrevBtn").onclick = () => {
        fcIndex = (fcIndex - 1 + fcDeck.length) % fcDeck.length;
        fcFlipped = false;
        renderFlashcards();
      };
      document.getElementById("fcNextBtn").onclick = () => {
        fcIndex = (fcIndex + 1) % fcDeck.length;
        fcFlipped = false;
        renderFlashcards();
      };
      document.getElementById("fcMasterBtn").onclick = () => {
        if (isMastered) {
          state.masteredCards = state.masteredCards.filter((id) => id !== card.id);
        } else {
          state.masteredCards.push(card.id);
        }
        saveState();
        renderFlashcards();
      };
    }
  }

  // ---------- Quiz ----------
  function startQuiz(mode) {
    quizMode = mode;
    let pool = DATA.quizzes.filter((q) => mode === "all" || q.chap === Number(mode));
    pool = [...pool].sort(() => Math.random() - 0.5);
    if (mode === "all" && pool.length > 20) pool = pool.slice(0, 20);
    quizQuestions = pool;
    quizIdx = 0;
    quizScore = 0;
    quizAnswered = false;
    quizFinished = false;
  }

  function renderQuiz() {
    if (!quizQuestions.length) startQuiz(quizMode);

    if (quizFinished) {
      const pct = Math.round((quizScore / quizQuestions.length) * 100);
      if (state.bestQuizScore === null || pct > state.bestQuizScore) {
        state.bestQuizScore = pct;
        saveState();
      }
      mainContent.innerHTML = `
        <div class="card" style="text-align:center;padding:36px 20px;">
          <h2>🎉 Hoàn thành bài trắc nghiệm!</h2>
          <div style="font-size:2.4rem;font-weight:800;color:var(--primary);margin:14px 0;">
            ${quizScore} / ${quizQuestions.length} (${pct}%)
          </div>
          <p style="color:var(--text-muted);margin-bottom:20px;">
            ${pct >= 80 ? "Xuất sắc! Bạn đã nắm rất vững kiến thức." : pct >= 50 ? "Khá tốt! Hãy ôn lại những câu chưa đúng nhé." : "Cần ôn thêm lý thuyết và flashcards rồi thử lại!"}
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="btn-primary" id="retryQuizBtn">Làm lại đề mới</button>
            <button class="btn-secondary" id="backDashBtn">Về Tổng quan</button>
          </div>
        </div>
      `;
      document.getElementById("retryQuizBtn").onclick = () => {
        startQuiz(quizMode);
        renderQuiz();
      };
      document.getElementById("backDashBtn").onclick = () => {
        currentView = "dashboard";
        render();
      };
      return;
    }

    const q = quizQuestions[quizIdx];
    mainContent.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Trắc Nghiệm Ôn Thi</h1>
          <p class="page-subtitle">Chọn câu trả lời đúng nhất để xem giải thích chi tiết</p>
        </div>
        <select class="select-input" id="quizModeSelect">
          <option value="all" ${quizMode === "all" ? "selected" : ""}>Thi thử tổng hợp (tối đa 20 câu)</option>
          ${DATA.chapters
            .map(
              (ch) => `<option value="${ch.id}" ${quizMode === String(ch.id) ? "selected" : ""}>Chỉ ${ch.shortTitle}</option>`
            )
            .join("")}
        </select>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:var(--text-muted);margin-bottom:10px;">
          <span>Câu ${quizIdx + 1} / ${quizQuestions.length} (Chương ${q.chap})</span>
          <span>Điểm hiện tại: ${quizScore}</span>
        </div>
        <div style="font-size:1.08rem;font-weight:600;margin-bottom:12px;">${q.q}</div>
        <div class="quiz-options" id="quizOptions">
          ${q.options
            .map(
              (opt, i) => `
            <button class="quiz-option" data-opt="${i}">${String.fromCharCode(65 + i)}. ${opt}</button>
          `
            )
            .join("")}
        </div>
        <div id="quizFeedback"></div>
      </div>
    `;

    document.getElementById("quizModeSelect").onchange = (e) => {
      startQuiz(e.target.value);
      renderQuiz();
    };

    const optBtns = mainContent.querySelectorAll(".quiz-option");
    optBtns.forEach((btn) => {
      btn.onclick = () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.dataset.opt);
        const isCorrect = chosen === q.answer;
        if (isCorrect) quizScore++;

        optBtns.forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.answer) b.classList.add("correct");
          else if (idx === chosen && !isCorrect) b.classList.add("wrong");
        });

        document.getElementById("quizFeedback").innerHTML = `
          <div class="quiz-explain">
            <strong>${isCorrect ? "✓ Chính xác!" : "✗ Chưa đúng."}</strong> ${q.explain}
          </div>
          <div style="margin-top:14px;text-align:right;">
            <button class="btn-primary" id="nextQuizBtn">
              ${quizIdx + 1 < quizQuestions.length ? "Câu tiếp theo →" : "Xem kết quả"}
            </button>
          </div>
        `;

        document.getElementById("nextQuizBtn").onclick = () => {
          if (quizIdx + 1 < quizQuestions.length) {
            quizIdx++;
            quizAnswered = false;
          } else {
            quizFinished = true;
          }
          renderQuiz();
        };
      };
    });
  }

  // ---------- Case Studies ----------
  function renderCases() {
    mainContent.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Giải Bài Tập Tình Huống</h1>
          <p class="page-subtitle">Tự phân tích trước khi nhấn "Xem đáp án mẫu" để ghi nhớ sâu hơn</p>
        </div>
      </div>
      ${DATA.cases
        .map(
          (c) => `
        <div class="card">
          <h3>${c.title}</h3>
          <p style="margin-bottom:12px;">${c.prompt}</p>
          <button class="btn-secondary" data-toggle-case="${c.id}">👁️ Xem đáp án mẫu</button>
          <div class="case-answer" id="case-ans-${c.id}" hidden>
            ${c.answer}
          </div>
        </div>
      `
        )
        .join("")}
    `;

    mainContent.querySelectorAll("[data-toggle-case]").forEach((btn) => {
      btn.onclick = () => {
        const box = document.getElementById(`case-ans-${btn.dataset.toggleCase}`);
        const willShow = box.hidden;
        box.hidden = !willShow;
        btn.textContent = willShow ? "🙈 Ẩn đáp án mẫu" : "👁️ Xem đáp án mẫu";
      };
    });
  }

  // ---------- Search ----------
  function renderSearch(query) {
    const q = query.trim().toLowerCase();
    const matchedChapters = [];
    DATA.chapters.forEach((ch) => {
      ch.sections.forEach((sec) => {
        const plain = sec.html.replace(/<[^>]+>/g, " ").toLowerCase();
        if (sec.heading.toLowerCase().includes(q) || plain.includes(q)) {
          matchedChapters.push({ chap: ch, sec });
        }
      });
    });

    const matchedCards = DATA.flashcards.filter(
      (c) => c.q.toLowerCase().includes(q) || c.a.toLowerCase().includes(q)
    );

    mainContent.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Kết quả tìm kiếm: "${query}"</h1>
          <p class="page-subtitle">Tìm thấy ${matchedChapters.length} mục lý thuyết và ${matchedCards.length} flashcard</p>
        </div>
      </div>

      ${matchedChapters
        .map(
          (m) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="tag">${m.chap.shortTitle}</span>
            <button class="btn-secondary" data-jump-chap="${m.chap.id}">Mở chương →</button>
          </div>
          <h3>${m.sec.heading}</h3>
          ${m.sec.html}
        </div>
      `
        )
        .join("")}

      ${
        matchedCards.length
          ? `<h2 style="font-size:1.1rem;margin:18px 0 10px;">Flashcards liên quan</h2>` +
            matchedCards
              .map(
                (c) => `
              <div class="card">
                <div class="tag" style="margin-bottom:6px;">Chương ${c.chap}</div>
                <div style="font-weight:700;margin-bottom:4px;">${c.q}</div>
                <div style="color:var(--text-muted);">${c.a}</div>
              </div>
            `
              )
              .join("")
          : ""
      }

      ${
        !matchedChapters.length && !matchedCards.length
          ? '<div class="card">Không tìm thấy nội dung phù hợp. Hãy thử từ khóa khác (vd: "lỗi", "Quốc hội", "thừa kế", "nhãn hiệu").</div>'
          : ""
      }
    `;

    mainContent.querySelectorAll("[data-jump-chap]").forEach((btn) => {
      btn.onclick = () => {
        currentView = "chapter";
        currentChapterId = Number(btn.dataset.jumpChap);
        searchInput.value = "";
        clearSearchBtn.hidden = true;
        render();
      };
    });
  }

  function render() {
    setActiveNav();
    const query = searchInput.value.trim();
    if (query.length > 0) {
      renderSearch(query);
      return;
    }
    if (currentView === "dashboard") renderDashboard();
    else if (currentView === "chapter") renderChapter();
    else if (currentView === "flashcards") renderFlashcards();
    else if (currentView === "quiz") renderQuiz();
    else if (currentView === "cases") renderCases();
  }

  // Event listeners
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentView = btn.dataset.view;
      searchInput.value = "";
      clearSearchBtn.hidden = true;
      closeMobileSidebar();
      render();
    });
  });

  searchInput.addEventListener("input", () => {
    clearSearchBtn.hidden = searchInput.value.trim().length === 0;
    render();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearSearchBtn.hidden = true;
    render();
  });

  themeToggleBtn.addEventListener("click", () => {
    state.darkMode = !state.darkMode;
    applyTheme();
    saveState();
  });

  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    if (confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ ôn tập không?")) {
      state = { ...defaultState, darkMode: state.darkMode };
      saveState();
      render();
    }
  });

  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    sidebar.classList.add("open");
    sidebarBackdrop.classList.add("open");
  });
  document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  // Init
  applyTheme();
  updateProgressUI();
  render();
})();
