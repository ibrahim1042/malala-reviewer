const form = document.getElementById("reviewForm");
const clearBtn = document.getElementById("clearBtn");
const cvText = document.getElementById("cvText");
const roleInput = document.getElementById("role");
const experienceInput = document.getElementById("experience");
const overallScore = document.getElementById("overallScore");
const scoreMessage = document.getElementById("scoreMessage");
const wordCount = document.getElementById("wordCount");
const meterFill = document.getElementById("meterFill");
const categoryList = document.getElementById("categoryList");
const strengthsList = document.getElementById("strengthsList");
const improvementsList = document.getElementById("improvementsList");
const priorityText = document.getElementById("priorityText");
const portfolioImage = document.getElementById("portfolioImage");
const dropZone = document.getElementById("dropZone");
const imagePreview = document.getElementById("imagePreview");
const previewImg = document.getElementById("previewImg");
const imageName = document.getElementById("imageName");
const imageMeta = document.getElementById("imageMeta");
const imageFeedback = document.getElementById("imageFeedback");
const removeImageBtn = document.getElementById("removeImageBtn");

let selectedImage = null;

const checks = [
  {
    name: "Clarity",
    weight: 18,
    test: ({ words, text }) => {
      let score = 0;
      if (words >= 180) score += 35;
      if (words >= 350) score += 25;
      if (hasAny(text, ["summary", "profile", "objective", "about me"])) score += 20;
      if (averageSentenceLength(text) <= 26) score += 20;
      return clamp(score);
    },
    good: "Your profile gives enough context for a reviewer to understand your background.",
    bad: "Add a concise summary and make the content easier to scan with shorter sentences."
  },
  {
    name: "Role fit",
    weight: 16,
    test: ({ text, role }) => {
      let score = role ? 25 : 5;
      const roleWords = role.toLowerCase().split(/\W+/).filter((word) => word.length > 3);
      const matches = roleWords.filter((word) => text.includes(word)).length;
      score += Math.min(matches * 18, 45);
      if (hasAny(text, ["skills", "tools", "technologies", "stack"])) score += 20;
      if (hasAny(text, ["certification", "course", "training"])) score += 10;
      return clamp(score);
    },
    good: "The content connects your experience to the type of role you are targeting.",
    bad: "Mention the target role clearly and include skills that match that role."
  },
  {
    name: "Evidence",
    weight: 20,
    test: ({ text }) => {
      let score = 0;
      if (/\d/.test(text)) score += 25;
      if (hasAny(text, ["increased", "reduced", "improved", "built", "launched", "delivered"])) score += 25;
      if (hasAny(text, ["revenue", "users", "performance", "conversion", "accuracy", "traffic"])) score += 20;
      if (hasAny(text, ["award", "recognized", "published", "promoted", "selected"])) score += 15;
      if (countMatches(text, /\b\d+%|\b\d+\+|\b\d{2,}\b/g) >= 2) score += 15;
      return clamp(score);
    },
    good: "You include measurable achievements, which makes your profile more credible.",
    bad: "Replace vague responsibilities with numbers, outcomes, and proof of impact."
  },
  {
    name: "Projects",
    weight: 18,
    test: ({ text }) => {
      let score = 0;
      if (hasAny(text, ["project", "portfolio", "case study"])) score += 25;
      if (hasAny(text, ["github", "gitlab", "demo", "live", "behance", "dribbble"])) score += 25;
      if (hasAny(text, ["problem", "solution", "result", "impact"])) score += 25;
      if (hasAny(text, ["frontend", "backend", "api", "database", "design", "analysis", "research"])) score += 15;
      if (countMatches(text, /https?:\/\/|www\./g) > 0) score += 10;
      return clamp(score);
    },
    good: "Your projects are visible and give reviewers something concrete to judge.",
    bad: "Add project links, short case studies, and the problem-solution-result for each major project."
  },
  {
    name: "Professional polish",
    weight: 16,
    test: ({ text }) => {
      let score = 40;
      if (hasAny(text, ["email", "linkedin", "phone", "location"])) score += 20;
      if (countMatches(text, /[.!?]/g) >= 8) score += 10;
      if (!hasAny(text, ["i am very passionate", "hard worker", "team player", "fast learner"])) score += 15;
      if (countMatches(text, /\b(the|and|for|with|from)\b/g) > 12) score += 10;
      if (text.length > 0 && text === text.toUpperCase()) score -= 25;
      return clamp(score);
    },
    good: "The profile feels professional and includes useful contact or profile details.",
    bad: "Remove generic phrases and make sure contact, LinkedIn, and portfolio links are easy to find."
  },
  {
    name: "Completeness",
    weight: 12,
    test: ({ text, experience }) => {
      let score = 0;
      if (hasAny(text, ["education", "degree", "university", "college"])) score += 18;
      if (hasAny(text, ["experience", "internship", "work", "employment"])) score += 22;
      if (hasAny(text, ["skills", "tools", "technologies"])) score += 20;
      if (hasAny(text, ["achievement", "award", "result", "impact"])) score += 18;
      if (experience === "student" && hasAny(text, ["coursework", "volunteer", "club", "academic"])) score += 12;
      if (experience !== "student" && hasAny(text, ["leadership", "stakeholder", "client", "mentor"])) score += 12;
      return clamp(score);
    },
    good: "The major CV sections are present, so reviewers can evaluate you quickly.",
    bad: "Include education, experience, skills, projects, achievements, and links."
  }
];

function hasAny(text, terms) {
  return terms.some((term) => text.includes(term));
}

function countMatches(text, pattern) {
  return (text.match(pattern) || []).length;
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getWords(text) {
  return text.trim().split(/\s+/).filter(Boolean);
}

function averageSentenceLength(text) {
  const sentences = text.split(/[.!?]+/).map((sentence) => sentence.trim()).filter(Boolean);
  if (!sentences.length) return 100;
  const totalWords = sentences.reduce((sum, sentence) => sum + getWords(sentence).length, 0);
  return totalWords / sentences.length;
}

function scoreColor(score) {
  if (score < 45) return "var(--danger)";
  if (score < 70) return "var(--warning)";
  return "var(--accent)";
}

function scoreLabel(score) {
  if (score >= 85) return "Excellent and competitive.";
  if (score >= 70) return "Strong, with a few clear upgrades.";
  if (score >= 50) return "Decent base, but needs sharper proof.";
  return "Needs major improvement before applying.";
}

function renderList(element, items) {
  element.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    element.appendChild(li);
  });
}

function renderCategories(results) {
  categoryList.innerHTML = "";
  results.forEach((result) => {
    const item = document.createElement("article");
    item.className = "category";
    item.innerHTML = `
      <div class="category-top">
        <span>${result.name}</span>
        <span>${result.score}/100</span>
      </div>
      <div class="mini-meter" aria-hidden="true">
        <span style="width: ${result.score}%; background: ${scoreColor(result.score)}"></span>
      </div>
    `;
    categoryList.appendChild(item);
  });
}

function reviewProfile(event) {
  event.preventDefault();

  const rawText = cvText.value.trim();
  const text = rawText.toLowerCase();
  const words = getWords(rawText);
  const role = roleInput.value.trim();
  const experience = experienceInput.value;

  wordCount.textContent = `${words.length} word${words.length === 1 ? "" : "s"}`;
  updateImageFeedback();

  if (words.length < 40) {
    overallScore.textContent = "18";
    scoreMessage.textContent = "Add more detail before relying on the rating.";
    meterFill.style.width = "18%";
    meterFill.style.background = scoreColor(18);
    renderCategories(checks.map((check) => ({ name: check.name, score: 20 })));
    renderList(strengthsList, ["You have started the review, but there is not enough material to judge fairly."]);
    renderList(improvementsList, [
      "Paste a fuller CV or portfolio description with projects, work history, skills, education, and links.",
      "Add measurable achievements such as numbers, percentages, users, revenue, speed, accuracy, or grades.",
      "Include your target role so the review can judge role fit."
    ]);
    priorityText.textContent = "Expand the content first. A realistic review needs enough evidence to evaluate.";
    return;
  }

  const context = { text, words: words.length, role, experience };
  const results = checks.map((check) => ({
    name: check.name,
    score: check.test(context),
    weight: check.weight,
    good: check.good,
    bad: check.bad
  }));

  const totalWeight = results.reduce((sum, result) => sum + result.weight, 0);
  const finalScore = Math.round(
    results.reduce((sum, result) => sum + result.score * result.weight, 0) / totalWeight
  );

  overallScore.textContent = finalScore;
  scoreMessage.textContent = scoreLabel(finalScore);
  meterFill.style.width = `${finalScore}%`;
  meterFill.style.background = scoreColor(finalScore);

  renderCategories(results);

  const strengths = results
    .filter((result) => result.score >= 70)
    .map((result) => result.good);

  const improvements = results
    .filter((result) => result.score < 70)
    .sort((a, b) => a.score - b.score)
    .map((result) => result.bad);

  renderList(
    strengthsList,
    strengths.length ? strengths : ["The profile has usable material, but no category is strong yet."]
  );

  renderList(
    improvementsList,
    improvements.length ? improvements : ["Your profile is strong. Keep refining wording and tailoring it for each job."]
  );

  const weakest = [...results].sort((a, b) => a.score - b.score)[0];
  priorityText.textContent = `${weakest.name}: ${weakest.bad}`;
}

function clearReview() {
  form.reset();
  clearImage();
  overallScore.textContent = "--";
  scoreMessage.textContent = "Submit your content to begin.";
  wordCount.textContent = "0 words";
  meterFill.style.width = "0%";
  categoryList.innerHTML = "";
  renderList(strengthsList, ["Your feedback will appear after the review."]);
  renderList(improvementsList, ["Add your CV or portfolio text first."]);
  priorityText.textContent = "No priority yet.";
  imageFeedback.textContent = "Upload a portfolio picture to include a visual check.";
}

function handleImageFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    imageFeedback.textContent = "Please upload a valid image file.";
    return;
  }

  selectedImage = file;
  const imageUrl = URL.createObjectURL(file);
  previewImg.src = imageUrl;
  imageName.textContent = file.name;
  imageMeta.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
  imagePreview.classList.remove("hidden");
  updateImageFeedback();
}

function clearImage() {
  selectedImage = null;
  portfolioImage.value = "";
  previewImg.removeAttribute("src");
  imageName.textContent = "No image selected";
  imageMeta.textContent = "";
  imagePreview.classList.add("hidden");
}

function updateImageFeedback() {
  if (!selectedImage) {
    imageFeedback.textContent = "No portfolio picture uploaded. Add one if you want the reviewer to consider presentation.";
    return;
  }

  const sizeMb = selectedImage.size / 1024 / 1024;
  const notes = ["Image uploaded successfully."];

  if (sizeMb > 5) {
    notes.push("The file is large, so compress it before sending it to recruiters or clients.");
  } else {
    notes.push("The file size is reasonable for sharing.");
  }

  notes.push("For a deeper rating, also paste the readable text from the image into the CV box.");
  imageFeedback.textContent = notes.join(" ");
}

form.addEventListener("submit", reviewProfile);
clearBtn.addEventListener("click", clearReview);
portfolioImage.addEventListener("change", (event) => handleImageFile(event.target.files[0]));
removeImageBtn.addEventListener("click", () => {
  clearImage();
  updateImageFeedback();
});

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");
  });
});

dropZone.addEventListener("drop", (event) => {
  handleImageFile(event.dataTransfer.files[0]);
});
