let alumniData = [];
let currentFilteredList = [];
const sessionAddedIds = new Set();
const ITEMS_PER_PAGE = 6;
let visibleCount = ITEMS_PER_PAGE;

const DEFAULT_INDUSTRIES = [
  "Technology",
  "Manufacturing & Robotics",
  "Engineering",
  "Finance",
  "Education"
];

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
    resultsCount.textContent =
      "Unable to load alumni.json. Please open this project using a local server.";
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
    "All Faculties",
    data.map((a) => a.faculty)
  );
  populateSelectOptions(
    industryFilter,
    "All Industries",
    data.map((a) => a.industry)
  );
  populateSelectOptions(
    locationFilter,
    "All Locations",
    data.map((a) => a.location)
  );
  populateSelectOptions(
    yearFilter,
    "All Graduation Years",
    data.map((a) => a.gradYear.toString()),
    (a, b) => Number(b) - Number(a)
  );
}

function populateRegistrationDropdowns(data) {
  const faculties = [...new Set(data.map((a) => a.faculty))].sort((a, b) =>
    a.localeCompare(b)
  );
  const prevFaculty = regFaculty.value;
  regFaculty.innerHTML = '<option value="">Select Faculty</option>';
  faculties.forEach((faculty) => {
    const option = document.createElement("option");
    option.value = faculty;
    option.textContent = faculty;
    regFaculty.appendChild(option);
  });
  const otherFacultyOpt = document.createElement("option");
  otherFacultyOpt.value = "Other";
  otherFacultyOpt.textContent = "Other (Specify)";
  regFaculty.appendChild(otherFacultyOpt);
  if (prevFaculty) regFaculty.value = prevFaculty;

  const industries = [
    ...new Set([...DEFAULT_INDUSTRIES, ...data.map((a) => a.industry)])
  ].sort((a, b) => a.localeCompare(b));
  const prevIndustry = regIndustry.value;
  regIndustry.innerHTML = '<option value="">Select Industry</option>';
  industries.forEach((industry) => {
    const option = document.createElement("option");
    option.value = industry;
    option.textContent = industry;
    regIndustry.appendChild(option);
  });
  const otherIndustryOpt = document.createElement("option");
  otherIndustryOpt.value = "Other";
  otherIndustryOpt.textContent = "Other (Specify)";
  regIndustry.appendChild(otherIndustryOpt);
  if (prevIndustry) regIndustry.value = prevIndustry;
}

// 4. Render Alumni Cards (Paginated by visibleCount)
function renderAlumniCards() {
  alumniGrid.innerHTML = "";
  const totalMatches = currentFilteredList.length;

  if (totalMatches === 0) {
    resultsCount.textContent = `Showing 0 of ${alumniData.length} UTM alumni`;
    emptyState.classList.remove("hidden");
    viewMoreContainer.classList.add("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  const visibleItems = currentFilteredList.slice(0, visibleCount);
  resultsCount.textContent = `Showing ${visibleItems.length} of ${totalMatches} matching UTM alumni`;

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
          <span class="tag">Class of ${escapeHtml(alumnus.gradYear)}</span>
          <span class="tag">${safeLocation}</span>
          ${
            alumnus.openToMentor
              ? '<span class="tag tag-mentor">Open to Mentor</span>'
              : ""
          }
          ${
            sessionAddedIds.has(alumnus.id)
              ? '<span class="tag tag-session">Added This Session</span>'
              : ""
          }
        </div>

        <p class="card-impact">${safeImpact}</p>
      </div>

      <button type="button" class="btn-primary view-profile-btn" data-id="${safeId}">
        View Career &amp; Impact
      </button>
    `;

    alumniGrid.appendChild(card);
  });

  const remaining = totalMatches - visibleItems.length;
  if (remaining > 0) {
    const nextBatch = Math.min(ITEMS_PER_PAGE, remaining);
    viewMoreBtn.textContent = `View More (${nextBatch} of ${remaining} remaining)`;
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

  const modalAvatar = document.getElementById("modalAvatar");
  modalAvatar.src = alumnus.avatar;
  modalAvatar.alt = `${alumnus.name} Avatar`;
  modalAvatar.onerror = () => {
    modalAvatar.onerror = null;
    modalAvatar.src = getFallbackAvatar(alumnus.name);
  };

  document.getElementById("modalName").textContent = alumnus.name;
  document.getElementById("modalRole").textContent = `${alumnus.role} at ${alumnus.company}`;
  document.getElementById("modalMeta").textContent = `${alumnus.faculty} (${alumnus.programme}) • Class of ${alumnus.gradYear} • ${alumnus.location}`;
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
    formFeedback.textContent = "Please complete all fields before sending your request.";
    formFeedback.className = "form-feedback feedback-error";
    return;
  }

  if (!email.includes("@") || !email.includes(".")) {
    formFeedback.textContent = "Please enter a valid email address.";
    formFeedback.className = "form-feedback feedback-error";
    return;
  }

  formFeedback.textContent = `Request sent! Your message to ${target} has been logged for alumni outreach.`;
  formFeedback.className = "form-feedback feedback-success";
  connectForm.reset();
});

// 8. Interaction 4: Register as Alumni Modal & Live Avatar Preview
function updateRegisterPreview() {
  const nameVal = regName.value;
  const initials = getInitials(nameVal);
  const avatarUrl = getDiceBearAvatarUrl(nameVal);

  regAvatarPreview.src = avatarUrl;
  regSeedLabel.textContent = `Initials: ${initials}`;
  regIdPreview.textContent = `ID: ${getNextAlumniId()}`;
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
    return failRegisterValidation(regName, "Please enter your full name.");
  }
  if (!selectedFaculty) {
    return failRegisterValidation(regFaculty, "Please select your UTM faculty.");
  }
  if (selectedFaculty === "Other" && !customFaculty) {
    return failRegisterValidation(regFacultyOther, "Please specify your faculty name.");
  }
  if (!programme) {
    return failRegisterValidation(regProgramme, "Please enter your academic programme.");
  }
  if (!gradYearRaw || !Number.isInteger(gradYear) || gradYear < 1975 || gradYear > 2026) {
    return failRegisterValidation(
      regGradYear,
      "Please enter a valid graduation year between 1975 and 2026."
    );
  }
  if (!role) {
    return failRegisterValidation(regRole, "Please enter your current role or job title.");
  }
  if (!company) {
    return failRegisterValidation(regCompany, "Please enter your company or organization.");
  }
  if (!selectedIndustry) {
    return failRegisterValidation(regIndustry, "Please select your industry.");
  }
  if (selectedIndustry === "Other" && !customIndustry) {
    return failRegisterValidation(regIndustryOther, "Please specify your industry.");
  }
  if (!location) {
    return failRegisterValidation(regLocation, "Please enter your city and country.");
  }
  if (!impactSummary) {
    return failRegisterValidation(
      regImpactSummary,
      "Please provide a short summary of your career impact."
    );
  }
  if (achievements.length === 0) {
    return failRegisterValidation(
      regAchievements,
      "Please add at least one achievement (separated by new lines or commas)."
    );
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
  showToast(
    `${newAlumnus.name} (${newAlumnus.id}) added to the live directory for this session.`
  );

  document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
});

// Event Listeners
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
