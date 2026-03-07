const generateBtn = document.getElementById("generate-btn");
const regenerateBtn = document.getElementById("regenerate-btn");
const saveBtn = document.getElementById("save-btn");
const ingredientsInput = document.getElementById("ingredients-input");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error-message");
const recipeResult = document.getElementById("recipe-result");

const dishNameEl = document.getElementById("dish-name");
const cookingTimeEl = document.querySelector("#cooking-time .meta-value");
const difficultyEl = document.querySelector("#difficulty-level .meta-value");
const ingredientsList = document.getElementById("ingredients-list");
const instructionsList = document.getElementById("instructions-list");
const recipeImage = document.getElementById("recipe-image");
const recipeImagePlaceholder = document.getElementById("recipe-image-placeholder");
const imageContainer = document.getElementById("recipe-image-container");

// Modal elements
const imageModal = document.getElementById("image-modal");
const modalImage = document.getElementById("modal-image");
const modalClose = document.getElementById("modal-close");
const modalDownload = document.getElementById("modal-download");

// Saved recipes elements
const savedSection = document.getElementById("saved-section");
const savedList = document.getElementById("saved-list");

// Suggestions dropdown
const suggestionsDropdown = document.getElementById("suggestions-dropdown");

// Model selector
const modelSelect = document.getElementById("model-select");

// Current recipe state
let currentRecipe = null;
let currentImageUrl = null;

// ─── Ingredient Suggestions ──────────────────────────────
const COMMON_INGREDIENTS = [
  "egg", "eggs", "rice", "tomato", "onion", "garlic", "ginger",
  "potato", "chicken", "butter", "milk", "cheese", "salt", "pepper",
  "oil", "olive oil", "flour", "sugar", "lemon", "carrot", "spinach",
  "mushroom", "bell pepper", "broccoli", "paneer", "yogurt", "cream",
  "pasta", "bread", "beans", "corn", "peas", "cucumber", "lettuce",
  "avocado", "shrimp", "salmon", "tuna", "beef", "pork", "tofu",
  "soy sauce", "vinegar", "honey", "mustard", "chili", "cumin",
  "turmeric", "cinnamon", "paprika", "basil", "oregano", "parsley",
  "cilantro", "mint", "thyme", "rosemary", "coconut", "banana",
  "apple", "mango", "strawberry", "blueberry", "chocolate", "vanilla",
  "baking powder", "baking soda", "oats", "almond", "walnut", "cashew",
  "peanut", "sesame", "noodles", "tortilla", "bacon", "sausage",
  "ketchup", "mayonnaise", "celery", "zucchini", "eggplant", "cabbage",
  "cauliflower", "sweet potato", "pumpkin", "lentils", "chickpeas",
  "chicken breast", "ground beef", "ground chicken", "ground turkey", "ground pork",
  "chicken thighs", "chicken legs", "chicken wings"
];

ingredientsInput.addEventListener("input", () => {
  const fullText = ingredientsInput.value;
  // Get the last ingredient being typed (after the last comma)
  const parts = fullText.split(",");
  const currentPart = parts[parts.length - 1].trim().toLowerCase();

  if (currentPart.length < 2) {
    suggestionsDropdown.classList.add("hidden");
    suggestionsDropdown.innerHTML = "";
    return;
  }

  const matches = COMMON_INGREDIENTS.filter(
    (ing) => ing.toLowerCase().startsWith(currentPart) && ing.toLowerCase() !== currentPart
  ).slice(0, 6);

  if (matches.length === 0) {
    suggestionsDropdown.classList.add("hidden");
    suggestionsDropdown.innerHTML = "";
    return;
  }

  suggestionsDropdown.innerHTML = "";
  matches.forEach((match) => {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    item.textContent = match;
    item.addEventListener("click", () => {
      // Replace the last partial ingredient with the selected one
      const parts = ingredientsInput.value.split(",");
      parts[parts.length - 1] = " " + match;
      ingredientsInput.value = parts.join(",") + ", ";
      suggestionsDropdown.classList.add("hidden");
      suggestionsDropdown.innerHTML = "";
      ingredientsInput.focus();
    });
    suggestionsDropdown.appendChild(item);
  });

  suggestionsDropdown.classList.remove("hidden");
});

// Close suggestions on click outside
document.addEventListener("click", (e) => {
  if (!e.target.closest(".input-wrapper")) {
    suggestionsDropdown.classList.add("hidden");
  }
});

// ─── Markdown Cleanup ─────────────────────────────────────
function stripMarkdown(text) {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")   // **bold**
    .replace(/\*(.*?)\*/g, "$1")       // *italic*
    .replace(/__(.*?)__/g, "$1")       // __bold__
    .replace(/_(.*?)_/g, "$1")         // _italic_
    .replace(/`(.*?)`/g, "$1")         // `code`
    .replace(/^#+\s*/gm, "")           // # headings
    .replace(/^[-*]\s+/gm, "")         // - or * list bullets
    .replace(/^\d+\.\s+/gm, "")        // 1. numbered prefix
    .trim();
}

// ─── Generate Recipe ──────────────────────────────────────
async function generateRecipe() {
  const ingredients = ingredientsInput.value.trim();

  if (!ingredients) {
    showError("🥺 Oops! Please enter at least one ingredient.");
    return;
  }

  hideError();
  hideRecipe();
  showLoading();
  generateBtn.disabled = true;

  try {
    const response = await fetch("/generate-recipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients, model: modelSelect.value }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to generate recipe.");
    }

    renderRecipe(data.recipe, data.image);
  } catch (err) {
    showError("😔 " + (err.message || "Something went wrong. Please try again."));
  } finally {
    hideLoading();
    generateBtn.disabled = false;
  }
}

generateBtn.addEventListener("click", generateRecipe);

// Regenerate — same ingredients, new recipe
regenerateBtn.addEventListener("click", generateRecipe);

// ─── Streaming Instruction Reveal ─────────────────────────
let streamTimeout = null; // track so we can cancel on regenerate

function streamInstructions(steps) {
  // Cancel any previous streaming
  if (streamTimeout) {
    clearTimeout(streamTimeout);
    streamTimeout = null;
  }

  instructionsList.innerHTML = "";

  function showStep(index) {
    if (index >= steps.length) return;

    const text = stripMarkdown(steps[index]);
    const li = document.createElement("li");
    li.className = "step-streaming";
    li.textContent = "";
    instructionsList.appendChild(li);

    // Typewriter: reveal characters one by one
    let charIndex = 0;
    function typeChar() {
      if (charIndex < text.length) {
        li.textContent = text.slice(0, charIndex + 1);
        charIndex++;
        streamTimeout = setTimeout(typeChar, 18);
      } else {
        // Done typing this step — remove cursor, show next step
        li.classList.remove("step-streaming");
        streamTimeout = setTimeout(() => showStep(index + 1), 400);
      }
    }

    typeChar();
  }

  showStep(0);
}

// ─── Render Recipe ────────────────────────────────────────
function renderRecipe(recipe, imageUrl) {
  currentRecipe = recipe;
  currentImageUrl = imageUrl || null;

  // Reset save button
  saveBtn.classList.remove("saved");
  saveBtn.innerHTML = "<span>💾</span> Save Recipe";

  // Image
  if (imageUrl) {
    recipeImage.src = imageUrl;
    recipeImage.alt = stripMarkdown(recipe.dishName);
    recipeImage.classList.remove("hidden");
    recipeImagePlaceholder.classList.add("hidden");
    recipeImage.onerror = () => {
      recipeImage.classList.add("hidden");
      recipeImagePlaceholder.classList.remove("hidden");
    };
  } else {
    recipeImage.classList.add("hidden");
    recipeImagePlaceholder.classList.remove("hidden");
  }

  dishNameEl.textContent = stripMarkdown(recipe.dishName);
  cookingTimeEl.textContent = stripMarkdown(recipe.cookingTime);
  difficultyEl.textContent = stripMarkdown(recipe.difficultyLevel);

  // Ingredients (instant)
  ingredientsList.innerHTML = "";
  recipe.ingredients.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = stripMarkdown(item);
    ingredientsList.appendChild(li);
  });

  // Instructions (streaming effect)
  streamInstructions(recipe.instructions);

  // Show with fade-in animation
  recipeResult.classList.remove("hidden");
  recipeResult.classList.remove("fade-in");
  void recipeResult.offsetWidth;
  recipeResult.classList.add("fade-in");
}

// ─── Image Modal ──────────────────────────────────────────
imageContainer.addEventListener("click", () => {
  const src = recipeImage.src;
  if (!src || recipeImage.classList.contains("hidden")) return;

  modalImage.src = src;
  modalDownload.href = src;
  imageModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
});

function closeModal() {
  imageModal.classList.add("hidden");
  document.body.style.overflow = "";
}

modalClose.addEventListener("click", closeModal);
imageModal.querySelector(".modal-backdrop").addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !imageModal.classList.contains("hidden")) {
    closeModal();
  }
});

// ─── Save Recipe ──────────────────────────────────────────
saveBtn.addEventListener("click", () => {
  if (!currentRecipe) return;

  const saved = getSavedRecipes();

  // Check for duplicate by dish name
  const alreadySaved = saved.some(
    (r) => r.dishName === currentRecipe.dishName
  );

  if (alreadySaved) {
    saveBtn.classList.add("saved");
    saveBtn.innerHTML = "<span>✅</span> Already Saved";
    return;
  }

  saved.push({
    dishName: stripMarkdown(currentRecipe.dishName),
    ingredients: currentRecipe.ingredients.map(stripMarkdown),
    instructions: currentRecipe.instructions.map(stripMarkdown),
    cookingTime: stripMarkdown(currentRecipe.cookingTime),
    difficultyLevel: stripMarkdown(currentRecipe.difficultyLevel),
    image: currentImageUrl,
    savedAt: Date.now(),
  });

  localStorage.setItem("savedRecipes", JSON.stringify(saved));

  saveBtn.classList.add("saved");
  saveBtn.innerHTML = "<span>✅</span> Saved!";

  renderSavedRecipes();
});

// ─── Saved Recipes ────────────────────────────────────────
function getSavedRecipes() {
  try {
    return JSON.parse(localStorage.getItem("savedRecipes")) || [];
  } catch {
    return [];
  }
}

function renderSavedRecipes() {
  const saved = getSavedRecipes();

  if (saved.length === 0) {
    savedSection.classList.add("hidden");
    return;
  }

  savedSection.classList.remove("hidden");
  savedList.innerHTML = "";

  saved.forEach((recipe, index) => {
    const card = document.createElement("div");
    card.className = "saved-card";

    // Image or placeholder
    if (recipe.image) {
      const img = document.createElement("img");
      img.className = "saved-card-image";
      img.src = recipe.image;
      img.alt = recipe.dishName;
      img.onerror = () => {
        img.replaceWith(createSavedPlaceholder());
      };
      card.appendChild(img);
    } else {
      card.appendChild(createSavedPlaceholder());
    }

    // Info
    const info = document.createElement("div");
    info.className = "saved-card-info";

    const title = document.createElement("p");
    title.className = "saved-card-title";
    title.textContent = recipe.dishName;
    info.appendChild(title);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "saved-card-delete";
    deleteBtn.textContent = "🗑️ Remove";
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteSavedRecipe(index);
    });
    info.appendChild(deleteBtn);

    card.appendChild(info);

    // Click to load saved recipe into the card
    card.addEventListener("click", () => {
      renderRecipe(recipe, recipe.image);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    savedList.appendChild(card);
  });
}

function createSavedPlaceholder() {
  const div = document.createElement("div");
  div.className = "saved-card-placeholder";
  div.textContent = "🍽️";
  return div;
}

function deleteSavedRecipe(index) {
  const saved = getSavedRecipes();
  saved.splice(index, 1);
  localStorage.setItem("savedRecipes", JSON.stringify(saved));
  renderSavedRecipes();
}

// Load saved recipes on page load
renderSavedRecipes();

// ─── UI Helpers ───────────────────────────────────────────
function showLoading() {
  loadingEl.classList.remove("hidden");
}

function hideLoading() {
  loadingEl.classList.add("hidden");
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

function hideError() {
  errorEl.classList.add("hidden");
}

function hideRecipe() {
  recipeResult.classList.add("hidden");
  recipeResult.classList.remove("fade-in");
}
