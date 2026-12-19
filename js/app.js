let alumniData = [];
let currentFilteredList = [];
const sessionAddedIds = new Set();
const ITEMS_PER_PAGE = 6;
let visibleCount = ITEMS_PER_PAGE;
let currentLang = "en";
let activeProfileId = null;

const DEFAULT_INDUSTRIES = [
  "Technology",
  "Manufacturing & Robotics",
  "Engineering",
  "Finance",
  "Education"
];

const TRANSLATIONS = {
  en: {
    pageTitle: "UTM Alumni Tracker | Career & Impact Directory",
    brandTitle: "Alumni Tracker",
    brandSubtitle: "Universiti Teknologi Malaysia Graduate Impact Network",
    navDirectory: "Directory",
    navImpact: "Global Impact",
    navRegister: "+ Register as Alumni",
    heroTitle: "Discover Where UTM Graduates Lead & Innovate",
    heroDescription:
      "Search verified alumni across faculties, graduation cohorts, industries, and global hubs to explore career pathways and connect with mentors.",
    heroRegisterBtn: "+ Register as Alumni",
    heroBrowseBtn: "Browse Directory",
    statTotalLabel: "Featured Alumni",
    statFacultiesLabel: "UTM Faculties",
    statMentorsLabel: "Open to Mentoring",
    searchPlaceholder: "Search by name, role, company, or skill...",
    mentorOnlyLabel: "Open to Mentor Only",
    allFaculties: "All Faculties",
    allIndustries: "All Industries",
    allLocations: "All Locations",
    allYears: "All Graduation Years",
    resetFilters: "Reset Filters",
    loadingRecords: "Loading alumni records...",
    loadError:
      "Unable to load alumni.json. Please open this project using a local server.",
    sessionHint: "New registrations are live in-memory for this session only.",
    showingZero: (total) => `Showing 0 of ${total} UTM alumni`,
    showingMatches: (visible, total) =>
      `Showing ${visible} of ${total} matching UTM alumni`,
    classOf: (year) => `Class of ${year}`,
    openToMentorTag: "Open to Mentor",
    addedSessionTag: "Added This Session",
    viewProfileBtn: "View Career & Impact",
    viewMoreBtn: (nextBatch, remaining) =>
      `View More (${nextBatch} of ${remaining} remaining)`,
    emptyTitle: "No alumni match your current filters",
    emptyDesc:
      "Try broadening your keyword search or clearing one or more filter dropdowns.",
    emptyResetBtn: "Clear All Filters",
    regModalTitle: "Register as UTM Alumni",
    regModalSubtitle:
      "Add your profile to the live directory (resets on page refresh).",
    regIdPrefix: "ID",
    regSeedPrefix: "Initials",
    regNameLabel: "Full Name",
    regNamePlaceholder: "e.g., Aisyah Binti Rahman",
    regFacultyLabel: "UTM Faculty",
    selectFaculty: "Select Faculty",
    otherSpecify: "Other (Specify)",
    regFacultyOtherLabel: "Specify Faculty",
    regFacultyOtherPlaceholder: "Enter your faculty name",
    regProgrammeLabel: "Academic Programme",
    regProgrammePlaceholder:
      "e.g., Bachelor of Computer Science (Software Engineering)",
    regGradYearLabel: "Graduation Year",
    regGradYearPlaceholder: "e.g., 2022",
    regRoleLabel: "Current Role / Job Title",
    regRolePlaceholder: "e.g., Senior Software Engineer",
    regCompanyLabel: "Company / Organization",
    regCompanyPlaceholder: "e.g., Grab",
    regIndustryLabel: "Industry",
    selectIndustry: "Select Industry",
    regIndustryOtherLabel: "Specify Industry",
    regIndustryOtherPlaceholder: "Enter your industry",
    regLocationLabel: "Location (City, Country)",
    regLocationPlaceholder: "e.g., Kuala Lumpur, Malaysia",
    regImpactLabel: "Career & Industry Impact Summary",
    regImpactPlaceholder:
      "Write a short paragraph summarizing your career impact...",
    regAchievementsLabel: "Key Achievements & Contributions",
    regAchievementsPlaceholder:
      "Enter one achievement per line, or separate with commas (e.g., UTM Dean's List, Led national AI rollout)",
    regAchievementsHint:
      "Separate multiple achievements with new lines or commas.",
    regMentorTitle: "Open to Mentoring",
    regMentorHint:
      "Allow UTM students and fellow graduates to reach out for mentorship.",
    regCancelBtn: "Cancel",
    regSubmitBtn: "Add Profile to Directory",
    modalMentorBadge: "Open to Mentoring",
    modalRoleAt: (role, company) => `${role} at ${company}`,
    modalImpactHeading: "Career & Industry Impact",
    modalAchievementsHeading: "Key Achievements & UTM Contributions",
    connectPrefix: "Connect with",
    senderNamePlaceholder: "Your Full Name (e.g., Ali Bin Abu)",
    senderEmailPlaceholder: "Your UTM Email (@graduate.utm.my)",
    senderMessagePlaceholder:
      "Briefly state your purpose (e.g., career advice, final-year project insight, guest talk)...",
    connectSubmitBtn: "Send Connection Request",
    connectErrEmpty: "Please complete all fields before sending your request.",
    connectErrEmail: "Please enter a valid email address.",
    connectSuccess: (target) =>
      `Request sent! Your message to ${target} has been logged for alumni outreach.`,
    errName: "Please enter your full name.",
    errFaculty: "Please select your UTM faculty.",
    errFacultyOther: "Please specify your faculty name.",
    errProgramme: "Please enter your academic programme.",
    errGradYear: "Please enter a valid graduation year between 1975 and 2026.",
    errRole: "Please enter your current role or job title.",
    errCompany: "Please enter your company or organization.",
    errIndustry: "Please select your industry.",
    errIndustryOther: "Please specify your industry.",
    errLocation: "Please enter your city and country.",
    errImpact: "Please provide a short summary of your career impact.",
    errAchievements:
      "Please add at least one achievement (separated by new lines or commas).",
    toastAdded: (name, id) =>
      `${name} (${id}) added to the live directory for this session.`,
    footerText:
      "SECV2223 Web Programming — Case Study 1: UTM Alumni Tracker Prototype (Sample Data Only) | Group 7 [Money Matters] 2026"
  },
  bm: {
    pageTitle: "Penjejak Alumni UTM | Direktori Kerjaya & Impak",
    brandTitle: "Penjejak Alumni",
    brandSubtitle:
      "Rangkaian Impak Graduan Universiti Teknologi Malaysia",
    navDirectory: "Direktori",
    navImpact: "Impak Global",
    navRegister: "+ Daftar sebagai Alumni",
    heroTitle: "Terokai Di Mana Graduan UTM Memimpin & Berinovasi",
    heroDescription:
      "Cari alumni yang disahkan merentasi fakulti, kohort graduasi, industri, dan hab global untuk meneroka laluan kerjaya serta berhubung dengan mentor.",
    heroRegisterBtn: "+ Daftar sebagai Alumni",
    heroBrowseBtn: "Layari Direktori",
    statTotalLabel: "Alumni Pilihan",
    statFacultiesLabel: "Fakulti UTM",
    statMentorsLabel: "Sedia Membimbing",
    searchPlaceholder:
      "Cari mengikut nama, jawatan, syarikat, atau kemahiran...",
    mentorOnlyLabel: "Sedia Membimbing Sahaja",
    allFaculties: "Semua Fakulti",
    allIndustries: "Semua Industri",
    allLocations: "Semua Lokasi",
    allYears: "Semua Tahun Graduasi",
    resetFilters: "Set Semula Penapis",
    loadingRecords: "Memuatkan rekod alumni...",
    loadError:
      "Tidak dapat memuatkan alumni.json. Sila buka projek ini menggunakan pelayan tempatan.",
    sessionHint:
      "Pendaftaran baharu disimpan dalam memori untuk sesi ini sahaja.",
    showingZero: (total) => `Memaparkan 0 daripada ${total} alumni UTM`,
    showingMatches: (visible, total) =>
      `Memaparkan ${visible} daripada ${total} alumni UTM yang sepadan`,
    classOf: (year) => `Kohort ${year}`,
    openToMentorTag: "Sedia Membimbing",
    addedSessionTag: "Ditambah Sesi Ini",
    viewProfileBtn: "Lihat Kerjaya & Impak",
    viewMoreBtn: (nextBatch, remaining) =>
      `Lihat Lagi (${nextBatch} daripada ${remaining} berbaki)`,
    emptyTitle: "Tiada alumni yang sepadan dengan penapis semasa",
    emptyDesc:
      "Cuba luaskan carian kata kunci anda atau kosongkan satu atau lebih penapis.",
    emptyResetBtn: "Kosongkan Semua Penapis",
    regModalTitle: "Daftar sebagai Alumni UTM",
    regModalSubtitle:
      "Tambah profil anda ke direktori langsung (ditetapkan semula apabila halaman dimuat semula).",
    regIdPrefix: "ID",
    regSeedPrefix: "Singkatan",
    regNameLabel: "Nama Penuh",
    regNamePlaceholder: "cth., Aisyah Binti Rahman",
    regFacultyLabel: "Fakulti UTM",
    selectFaculty: "Pilih Fakulti",
    otherSpecify: "Lain-lain (Nyatakan)",
    regFacultyOtherLabel: "Nyatakan Fakulti",
    regFacultyOtherPlaceholder: "Masukkan nama fakulti anda",
    regProgrammeLabel: "Program Pengajian",
    regProgrammePlaceholder:
      "cth., Sarjana Muda Sains Komputer (Kejuruteraan Perisian)",
    regGradYearLabel: "Tahun Graduasi",
    regGradYearPlaceholder: "cth., 2022",
    regRoleLabel: "Jawatan Semasa",
    regRolePlaceholder: "cth., Jurutera Perisian Kanan",
    regCompanyLabel: "Syarikat / Organisasi",
    regCompanyPlaceholder: "cth., Grab",
    regIndustryLabel: "Industri",
    selectIndustry: "Pilih Industri",
    regIndustryOtherLabel: "Nyatakan Industri",
    regIndustryOtherPlaceholder: "Masukkan industri anda",
    regLocationLabel: "Lokasi (Bandar, Negara)",
    regLocationPlaceholder: "cth., Kuala Lumpur, Malaysia",
    regImpactLabel: "Ringkasan Impak Kerjaya & Industri",
    regImpactPlaceholder:
      "Tulis satu perenggan ringkas mengenai impak kerjaya anda...",
    regAchievementsLabel: "Pencapaian Utama & Sumbangan",
    regAchievementsPlaceholder:
      "Masukkan satu pencapaian setiap baris, atau pisahkan dengan koma (cth., Anugerah Dekan UTM, Mengetuai projek AI nasional)",
    regAchievementsHint:
      "Pisahkan beberapa pencapaian dengan baris baharu atau koma.",
    regMentorTitle: "Sedia Membimbing",
    regMentorHint:
      "Benarkan pelajar dan rakan graduan UTM menghubungi anda untuk bimbingan.",
    regCancelBtn: "Batal",
    regSubmitBtn: "Tambah Profil ke Direktori",
    modalMentorBadge: "Sedia Membimbing",
    modalRoleAt: (role, company) => `${role} di ${company}`,
    modalImpactHeading: "Impak Kerjaya & Industri",
    modalAchievementsHeading: "Pencapaian Utama & Sumbangan UTM",
    connectPrefix: "Berhubung dengan",
    senderNamePlaceholder: "Nama Penuh Anda (cth., Ali Bin Abu)",
    senderEmailPlaceholder: "E-mel UTM Anda (@graduate.utm.my)",
    senderMessagePlaceholder:
      "Nyatakan tujuan anda secara ringkas (cth., nasihat kerjaya, pandangan projek tahun akhir, jemputan ceramah)...",
    connectSubmitBtn: "Hantar Permohonan Hubungan",
    connectErrEmpty:
      "Sila lengkapkan semua ruangan sebelum menghantar permohonan anda.",
    connectErrEmail: "Sila masukkan alamat e-mel yang sah.",
    connectSuccess: (target) =>
      `Permohonan dihantar! Mesej anda kepada ${target} telah direkodkan untuk hubungan alumni.`,
    errName: "Sila masukkan nama penuh anda.",
    errFaculty: "Sila pilih fakulti UTM anda.",
    errFacultyOther: "Sila nyatakan nama fakulti anda.",
    errProgramme: "Sila masukkan program pengajian anda.",
    errGradYear:
      "Sila masukkan tahun graduasi yang sah antara 1975 dan 2026.",
    errRole: "Sila masukkan jawatan semasa anda.",
    errCompany: "Sila masukkan nama syarikat atau organisasi anda.",
    errIndustry: "Sila pilih industri anda.",
    errIndustryOther: "Sila nyatakan industri anda.",
    errLocation: "Sila masukkan bandar dan negara anda.",
    errImpact: "Sila berikan ringkasan ringkas impak kerjaya anda.",
    errAchievements:
      "Sila masukkan sekurang-kurangnya satu pencapaian (dipisahkan dengan baris baharu atau koma).",
    toastAdded: (name, id) =>
      `${name} (${id}) telah ditambah ke direktori langsung untuk sesi ini.`,
    footerText:
      "SECV2223 Pengaturcaraan Web — Kajian Kes 1: Prototaip Penjejak Alumni UTM (Data Sampel Sahaja) | Kumpulan 7 [Money Matters] 2026"
  }
};

function t(key, ...args) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const val = dict[key];
  if (typeof val === "function") return val(...args);
  return val !== undefined ? val : key;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  const words = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "UTM";
  return words.map((word) => word.charAt(0).toUpperCase()).join("");
}

function getDiceBearAvatarUrl(name) {
  const initials = getInitials(name);
  return `https://api.dicebear.com/11.x/initial-face/svg?seed=${encodeURIComponent(initials)}`;
}

function getFallbackAvatar(name) {
  const initials = getInitials(name);
  return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(initials)}&backgroundColor=5c001f`;
}

function getNextAlumniId() {
  const nextNum = alumniData.length + 1;
  return `ALM-${String(nextNum).padStart(3, "0")}`;
}

function parseAchievements(rawValue) {
  const text = String(rawValue || "").trim();
  if (!text) return [];

  const parts = text.includes("\n") ? text.split(/\r?\n/) : text.split(",");
  return parts
    .map((item) => item.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

// Directory DOM Elements
const alumniGrid = document.getElementById("alumniGrid");
const emptyState = document.getElementById("emptyState");
const resultsCount = document.getElementById("resultsCount");
const viewMoreContainer = document.getElementById("viewMoreContainer");
const viewMoreBtn = document.getElementById("viewMoreBtn");
const sessionToast = document.getElementById("sessionToast");

const searchInput = document.getElementById("searchInput");
const facultyFilter = document.getElementById("facultyFilter");
const industryFilter = document.getElementById("industryFilter");
const locationFilter = document.getElementById("locationFilter");
const yearFilter = document.getElementById("yearFilter");
const mentorOnly = document.getElementById("mentorOnly");
const resetBtn = document.getElementById("resetBtn");
const emptyResetBtn = document.getElementById("emptyResetBtn");
const langButtons = document.querySelectorAll(".lang-btn");

// Profile Modal Elements
const profileModal = document.getElementById("profileModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeModalBtn = document.getElementById("closeModalBtn");
const connectForm = document.getElementById("connectForm");
const formFeedback = document.getElementById("formFeedback");

// Register Modal Elements
const registerModal = document.getElementById("registerModal");
const registerBackdrop = document.getElementById("registerBackdrop");
const openRegisterNavBtn = document.getElementById("openRegisterNavBtn");
const openRegisterHeroBtn = document.getElementById("openRegisterHeroBtn");
const closeRegisterBtn = document.getElementById("closeRegisterBtn");
const cancelRegisterBtn = document.getElementById("cancelRegisterBtn");
const registerForm = document.getElementById("registerForm");
const regFeedback = document.getElementById("regFeedback");

const regAvatarPreview = document.getElementById("regAvatarPreview");
const regIdPreview = document.getElementById("regIdPreview");
const regSeedLabel = document.getElementById("regSeedLabel");

const regName = document.getElementById("regName");
const regFaculty = document.getElementById("regFaculty");
const regFacultyOtherWrapper = document.getElementById("regFacultyOtherWrapper");
const regFacultyOther = document.getElementById("regFacultyOther");
const regProgramme = document.getElementById("regProgramme");
const regGradYear = document.getElementById("regGradYear");
const regRole = document.getElementById("regRole");
const regCompany = document.getElementById("regCompany");
const regIndustry = document.getElementById("regIndustry");
const regIndustryOtherWrapper = document.getElementById("regIndustryOtherWrapper");
const regIndustryOther = document.getElementById("regIndustryOther");
const regLocation = document.getElementById("regLocation");
const regImpactSummary = document.getElementById("regImpactSummary");
const regAchievements = document.getElementById("regAchievements");
const regOpenToMentor = document.getElementById("regOpenToMentor");

let toastTimeoutId = null;

function applyStaticTranslations() {
  document.documentElement.lang = currentLang === "bm" ? "ms" : "en";
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) {
      el.textContent = t(key);
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) {
      el.setAttribute("placeholder", t(key));
    }
  });

  langButtons.forEach((btn) => {
    const isActive = btn.dataset.lang === currentLang;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang] || lang === currentLang) return;
  currentLang = lang;
  applyStaticTranslations();

  if (alumniData.length > 0) {
    populateFilterDropdowns(alumniData);
    populateRegistrationDropdowns(alumniData);
    renderAlumniCards();
  }
  updateRegisterPreview();

  if (activeProfileId && !profileModal.classList.contains("hidden")) {
    const activeAlumnus = alumniData.find((a) => a.id === activeProfileId);
    if (activeAlumnus) {
      document.getElementById("modalRole").textContent = t(
        "modalRoleAt",
        activeAlumnus.role,
        activeAlumnus.company
      );
      document.getElementById("modalMeta").textContent = `${activeAlumnus.faculty} (${activeAlumnus.programme}) • ${t("classOf", activeAlumnus.gradYear)} • ${activeAlumnus.location}`;
    }
  }
}

function showToast(message) {
  if (!sessionToast) return;
  sessionToast.textContent = message;
  sessionToast.classList.remove("hidden");

  if (toastTimeoutId) clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    sessionToast.classList.add("hidden");
  }, 6000);
}

function syncBodyScrollLock() {
  const anyModalOpen =
    !profileModal.classList.contains("hidden") ||
    !registerModal.classList.contains("hidden");
  document.body.classList.toggle("modal-open", anyModalOpen);
}

// 1. Fetch JSON Data on Load into In-Memory Array
async function initAlumniTracker() {
  applyStaticTranslations();
  try {
    const response = await fetch("data/alumni.json");
    if (!response.ok) throw new Error("Failed to load alumni.json");
    alumniData = await response.json();

    populateStats(alumniData);
    populateFilterDropdowns(alumniData);
    populateRegistrationDropdowns(alumniData);
    updateRegisterPreview();

    currentFilteredList = [...alumniData];
    visibleCount = ITEMS_PER_PAGE;
    renderAlumniCards();
  } catch (error) {
    resultsCount.textContent = t("loadError");
    console.error(error);
  }
}

// 2. Populate Hero Stats
function populateStats(data) {
  document.getElementById("statTotal").textContent = data.length;
  const uniqueFaculties = new Set(data.map((item) => item.faculty));
  document.getElementById("statFaculties").textContent = uniqueFaculties.size;
  const mentorCount = data.filter((item) => item.openToMentor).length;
  document.getElementById("statMentors").textContent = mentorCount;
}

// 3. Dynamically Populate Filter Options from In-Memory Array
function populateSelectOptions(selectEl, defaultLabel, values, sortFn) {
  const previousValue = selectEl.value;
  selectEl.innerHTML = "";

  const defaultOpt = document.createElement("option");
  defaultOpt.value = "";
  defaultOpt.textContent = defaultLabel;
  selectEl.appendChild(defaultOpt);

  const uniqueValues = [...new Set(values)];
  if (sortFn) {
    uniqueValues.sort(sortFn);
  } else {
    uniqueValues.sort((a, b) => a.localeCompare(b));
  }

  uniqueValues.forEach((val) => {
    const option = document.createElement("option");
    option.value = val;
    option.textContent = val;
    selectEl.appendChild(option);
  });

  if (previousValue && uniqueValues.includes(previousValue)) {
    selectEl.value = previousValue;
  }
}

function populateFilterDropdowns(data) {
  populateSelectOptions(
    facultyFilter,
    t("allFaculties"),
    data.map((a) => a.faculty)
  );
  populateSelectOptions(
    industryFilter,
    t("allIndustries"),
    data.map((a) => a.industry)
  );
  populateSelectOptions(
    locationFilter,
    t("allLocations"),
    data.map((a) => a.location)
  );
  populateSelectOptions(
    yearFilter,
    t("allYears"),
    data.map((a) => a.gradYear.toString()),
    (a, b) => Number(b) - Number(a)
  );
}

function populateRegistrationDropdowns(data) {
  const faculties = [...new Set(data.map((a) => a.faculty))].sort((a, b) =>
    a.localeCompare(b)
  );
  const prevFaculty = regFaculty.value;
  regFaculty.innerHTML = `<option value="">${escapeHtml(t("selectFaculty"))}</option>`;
  faculties.forEach((faculty) => {
    const option = document.createElement("option");
    option.value = faculty;
    option.textContent = faculty;
    regFaculty.appendChild(option);
  });
  const otherFacultyOpt = document.createElement("option");
  otherFacultyOpt.value = "Other";
  otherFacultyOpt.textContent = t("otherSpecify");
  regFaculty.appendChild(otherFacultyOpt);
  if (prevFaculty) regFaculty.value = prevFaculty;

  const industries = [
    ...new Set([...DEFAULT_INDUSTRIES, ...data.map((a) => a.industry)])
  ].sort((a, b) => a.localeCompare(b));
  const prevIndustry = regIndustry.value;
  regIndustry.innerHTML = `<option value="">${escapeHtml(t("selectIndustry"))}</option>`;
  industries.forEach((industry) => {
    const option = document.createElement("option");
    option.value = industry;
    option.textContent = industry;
    regIndustry.appendChild(option);
  });
  const otherIndustryOpt = document.createElement("option");
  otherIndustryOpt.value = "Other";
  otherIndustryOpt.textContent = t("otherSpecify");
  regIndustry.appendChild(otherIndustryOpt);
  if (prevIndustry) regIndustry.value = prevIndustry;
}

// 4. Render Alumni Cards (Paginated by visibleCount)
function renderAlumniCards() {
  alumniGrid.innerHTML = "";
  const totalMatches = currentFilteredList.length;

  if (totalMatches === 0) {
    resultsCount.textContent = t("showingZero", alumniData.length);
    emptyState.classList.remove("hidden");
    viewMoreContainer.classList.add("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  const visibleItems = currentFilteredList.slice(0, visibleCount);
  resultsCount.textContent = t("showingMatches", visibleItems.length, totalMatches);

  visibleItems.forEach((alumnus) => {
    const card = document.createElement("article");
    card.className = "alumni-card";

    const safeName = escapeHtml(alumnus.name);
    const safeRole = escapeHtml(alumnus.role);
    const safeCompany = escapeHtml(alumnus.company);
    const safeFaculty = escapeHtml(alumnus.faculty);
    const safeLocation = escapeHtml(alumnus.location);
    const safeImpact = escapeHtml(alumnus.impactSummary);
    const safeId = escapeHtml(alumnus.id);
    const safeAvatar = escapeHtml(alumnus.avatar);
    const safeFallback = escapeHtml(getFallbackAvatar(alumnus.name));
    const safeClassOf = escapeHtml(t("classOf", alumnus.gradYear));
    const safeMentorTag = escapeHtml(t("openToMentorTag"));
    const safeSessionTag = escapeHtml(t("addedSessionTag"));
    const safeViewBtn = escapeHtml(t("viewProfileBtn"));

    card.innerHTML = `
      <div>
        <div class="card-top">
          <img
            src="${safeAvatar}"
            alt="${safeName}"
            class="avatar"
            onerror="this.onerror=null; this.src='${safeFallback}';"
          />
          <div>
            <h3 class="card-title">${safeName}</h3>
            <p class="card-role">${safeRole} @ ${safeCompany}</p>
          </div>
        </div>

        <div class="card-tags">
          <span class="tag">${safeFaculty}</span>
          <span class="tag">${safeClassOf}</span>
          <span class="tag">${safeLocation}</span>
          ${
            alumnus.openToMentor
              ? `<span class="tag tag-mentor">${safeMentorTag}</span>`
              : ""
          }
          ${
            sessionAddedIds.has(alumnus.id)
              ? `<span class="tag tag-session">${safeSessionTag}</span>`
              : ""
          }
        </div>

        <p class="card-impact">${safeImpact}</p>
      </div>

      <button type="button" class="btn-primary view-profile-btn" data-id="${safeId}">
        ${safeViewBtn}
      </button>
    `;

    alumniGrid.appendChild(card);
  });

  const remaining = totalMatches - visibleItems.length;
  if (remaining > 0) {
    const nextBatch = Math.min(ITEMS_PER_PAGE, remaining);
    viewMoreBtn.textContent = t("viewMoreBtn", nextBatch, remaining);
    viewMoreContainer.classList.remove("hidden");
  } else {
    viewMoreContainer.classList.add("hidden");
  }

  document.querySelectorAll(".view-profile-btn").forEach((btn) => {
    btn.addEventListener("click", () => openProfileModal(btn.dataset.id));
  });
}

// 5. Interaction 1: Multi-Criteria Search & Filtering
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const faculty = facultyFilter.value;
  const industry = industryFilter.value;
  const location = locationFilter.value;
  const year = yearFilter.value;
  const onlyMentors = mentorOnly.checked;

  currentFilteredList = alumniData.filter((a) => {
    const matchesQuery =
      !query ||
      a.name.toLowerCase().includes(query) ||
      a.role.toLowerCase().includes(query) ||
      a.company.toLowerCase().includes(query) ||
      a.programme.toLowerCase().includes(query) ||
      a.impactSummary.toLowerCase().includes(query);

    const matchesFaculty = !faculty || a.faculty === faculty;
    const matchesIndustry = !industry || a.industry === industry;
    const matchesLocation = !location || a.location === location;
    const matchesYear = !year || a.gradYear.toString() === year;
    const matchesMentor = !onlyMentors || a.openToMentor;

    return (
      matchesQuery &&
      matchesFaculty &&
      matchesIndustry &&
      matchesLocation &&
      matchesYear &&
      matchesMentor
    );
  });

  visibleCount = ITEMS_PER_PAGE;
  renderAlumniCards();
}

function resetAllFilters() {
  searchInput.value = "";
  facultyFilter.value = "";
  industryFilter.value = "";
  locationFilter.value = "";
  yearFilter.value = "";
  mentorOnly.checked = false;

  currentFilteredList = [...alumniData];
  visibleCount = ITEMS_PER_PAGE;
  renderAlumniCards();
}

viewMoreBtn.addEventListener("click", () => {
  visibleCount += ITEMS_PER_PAGE;
  renderAlumniCards();
});

// 6. Interaction 2: Open Detail Modal
function openProfileModal(id) {
  const alumnus = alumniData.find((a) => a.id === id);
  if (!alumnus) return;
  activeProfileId = id;

  const modalAvatar = document.getElementById("modalAvatar");
  modalAvatar.src = alumnus.avatar;
  modalAvatar.alt = `${alumnus.name} Avatar`;
  modalAvatar.onerror = () => {
    modalAvatar.onerror = null;
    modalAvatar.src = getFallbackAvatar(alumnus.name);
  };

  document.getElementById("modalName").textContent = alumnus.name;
  document.getElementById("modalRole").textContent = t(
    "modalRoleAt",
    alumnus.role,
    alumnus.company
  );
  document.getElementById("modalMeta").textContent = `${alumnus.faculty} (${alumnus.programme}) • ${t("classOf", alumnus.gradYear)} • ${alumnus.location}`;
  document.getElementById("modalImpact").textContent = alumnus.impactSummary;
  document.getElementById("connectTargetName").textContent = alumnus.name;

  const mentorBadge = document.getElementById("modalMentorBadge");
  mentorBadge.classList.toggle("hidden", !alumnus.openToMentor);

  const listEl = document.getElementById("modalAchievements");
  listEl.innerHTML = "";
  alumnus.achievements.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    listEl.appendChild(li);
  });

  connectForm.reset();
  formFeedback.textContent = "";
  formFeedback.className = "form-feedback";

  profileModal.classList.remove("hidden");
  syncBodyScrollLock();
}

function closeProfileModal() {
  activeProfileId = null;
  profileModal.classList.add("hidden");
  syncBodyScrollLock();
}

// 7. Interaction 3: Connection Form Validation & Confirmation
connectForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("senderName").value.trim();
  const email = document.getElementById("senderEmail").value.trim();
  const message = document.getElementById("senderMessage").value.trim();
  const target = document.getElementById("connectTargetName").textContent;

  if (!name || !email || !message) {
    formFeedback.textContent = t("connectErrEmpty");
    formFeedback.className = "form-feedback feedback-error";
    return;
  }

  if (!email.includes("@") || !email.includes(".")) {
    formFeedback.textContent = t("connectErrEmail");
    formFeedback.className = "form-feedback feedback-error";
    return;
  }

  formFeedback.textContent = t("connectSuccess", target);
  formFeedback.className = "form-feedback feedback-success";
  connectForm.reset();
});

// 8. Interaction 4: Register as Alumni Modal & Live Avatar Preview
function updateRegisterPreview() {
  const nameVal = regName.value;
  const initials = getInitials(nameVal);
  const avatarUrl = getDiceBearAvatarUrl(nameVal);

  regAvatarPreview.src = avatarUrl;
  regSeedLabel.textContent = `${t("regSeedPrefix")}: ${initials}`;
  regIdPreview.textContent = `${t("regIdPrefix")}: ${getNextAlumniId()}`;
}

function toggleOtherField(selectEl, wrapperEl, inputEl) {
  const isOther = selectEl.value === "Other";
  wrapperEl.classList.toggle("hidden", !isOther);
  inputEl.required = isOther;
  if (!isOther) {
    inputEl.value = "";
    inputEl.classList.remove("input-error");
  }
}

function clearRegisterErrors() {
  regFeedback.textContent = "";
  regFeedback.className = "form-feedback";
  registerForm
    .querySelectorAll(".input-error")
    .forEach((el) => el.classList.remove("input-error"));
}

function openRegisterModal() {
  populateRegistrationDropdowns(alumniData);
  registerForm.reset();
  regOpenToMentor.checked = true;
  toggleOtherField(regFaculty, regFacultyOtherWrapper, regFacultyOther);
  toggleOtherField(regIndustry, regIndustryOtherWrapper, regIndustryOther);
  clearRegisterErrors();
  updateRegisterPreview();

  registerModal.classList.remove("hidden");
  syncBodyScrollLock();
  regName.focus();
}

function closeRegisterModal() {
  registerModal.classList.add("hidden");
  syncBodyScrollLock();
}

function failRegisterValidation(fieldEl, message) {
  fieldEl.classList.add("input-error");
  regFeedback.textContent = message;
  regFeedback.className = "form-feedback feedback-error";
  fieldEl.focus();
}

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearRegisterErrors();

  const name = regName.value.trim();
  const selectedFaculty = regFaculty.value;
  const customFaculty = regFacultyOther.value.trim();
  const faculty = selectedFaculty === "Other" ? customFaculty : selectedFaculty;

  const programme = regProgramme.value.trim();
  const gradYearRaw = regGradYear.value.trim();
  const gradYear = Number(gradYearRaw);
  const role = regRole.value.trim();
  const company = regCompany.value.trim();

  const selectedIndustry = regIndustry.value;
  const customIndustry = regIndustryOther.value.trim();
  const industry = selectedIndustry === "Other" ? customIndustry : selectedIndustry;

  const location = regLocation.value.trim();
  const impactSummary = regImpactSummary.value.trim();
  const achievements = parseAchievements(regAchievements.value);
  const openToMentor = regOpenToMentor.checked;

  if (!name) {
    return failRegisterValidation(regName, t("errName"));
  }
  if (!selectedFaculty) {
    return failRegisterValidation(regFaculty, t("errFaculty"));
  }
  if (selectedFaculty === "Other" && !customFaculty) {
    return failRegisterValidation(regFacultyOther, t("errFacultyOther"));
  }
  if (!programme) {
    return failRegisterValidation(regProgramme, t("errProgramme"));
  }
  if (!gradYearRaw || !Number.isInteger(gradYear) || gradYear < 1975 || gradYear > 2026) {
    return failRegisterValidation(regGradYear, t("errGradYear"));
  }
  if (!role) {
    return failRegisterValidation(regRole, t("errRole"));
  }
  if (!company) {
    return failRegisterValidation(regCompany, t("errCompany"));
  }
  if (!selectedIndustry) {
    return failRegisterValidation(regIndustry, t("errIndustry"));
  }
  if (selectedIndustry === "Other" && !customIndustry) {
    return failRegisterValidation(regIndustryOther, t("errIndustryOther"));
  }
  if (!location) {
    return failRegisterValidation(regLocation, t("errLocation"));
  }
  if (!impactSummary) {
    return failRegisterValidation(regImpactSummary, t("errImpact"));
  }
  if (achievements.length === 0) {
    return failRegisterValidation(regAchievements, t("errAchievements"));
  }

  const newAlumnus = {
    id: getNextAlumniId(),
    name,
    faculty,
    programme,
    gradYear,
    role,
    company,
    industry,
    location,
    impactSummary,
    achievements,
    openToMentor,
    avatar: getDiceBearAvatarUrl(name)
  };

  // Temporary in-memory insertion only (never persisted to localStorage/sessionStorage/JSON)
  sessionAddedIds.add(newAlumnus.id);
  alumniData.unshift(newAlumnus);

  populateStats(alumniData);
  populateFilterDropdowns(alumniData);
  populateRegistrationDropdowns(alumniData);
  resetAllFilters();

  closeRegisterModal();
  showToast(t("toastAdded", newAlumnus.name, newAlumnus.id));

  document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
});

// Event Listeners
langButtons.forEach((btn) => {
  btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
});

searchInput.addEventListener("input", applyFilters);
facultyFilter.addEventListener("change", applyFilters);
industryFilter.addEventListener("change", applyFilters);
locationFilter.addEventListener("change", applyFilters);
yearFilter.addEventListener("change", applyFilters);
mentorOnly.addEventListener("change", applyFilters);
resetBtn.addEventListener("click", resetAllFilters);
emptyResetBtn.addEventListener("click", resetAllFilters);

closeModalBtn.addEventListener("click", closeProfileModal);
modalBackdrop.addEventListener("click", closeProfileModal);

openRegisterNavBtn.addEventListener("click", openRegisterModal);
openRegisterHeroBtn.addEventListener("click", openRegisterModal);
closeRegisterBtn.addEventListener("click", closeRegisterModal);
cancelRegisterBtn.addEventListener("click", closeRegisterModal);
registerBackdrop.addEventListener("click", closeRegisterModal);

regName.addEventListener("input", updateRegisterPreview);
regFaculty.addEventListener("change", () =>
  toggleOtherField(regFaculty, regFacultyOtherWrapper, regFacultyOther)
);
regIndustry.addEventListener("change", () =>
  toggleOtherField(regIndustry, regIndustryOtherWrapper, regIndustryOther)
);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!profileModal.classList.contains("hidden")) {
      closeProfileModal();
    }
    if (!registerModal.classList.contains("hidden")) {
      closeRegisterModal();
    }
  }
});

initAlumniTracker();
