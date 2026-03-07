const express = require("express");
const cors = require("cors");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files (no caching for development)
app.use(express.static(path.join(__dirname, "..", "frontend"), {
  etag: false,
  lastModified: false,
  setHeaders: (res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  },
}));

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Unsplash image search helper
async function fetchDishImage(dishName) {
  try {
    const query = encodeURIComponent(dishName + " food");
    const url = `https://api.unsplash.com/search/photos?query=${query}&per_page=1&client_id=${process.env.UNSPLASH_ACCESS_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      return data.results[0].urls.regular;
    }
  } catch (err) {
    console.error("Unsplash image fetch failed:", err.message);
  }
  return null;
}

// POST /generate-recipe
app.post("/generate-recipe", async (req, res) => {
  const { ingredients } = req.body;

  if (!ingredients || ingredients.trim().length === 0) {
    return res.status(400).json({ error: "Please provide at least one ingredient." });
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 1.2,
      },
    });

    // Random seed so regenerate gives a different recipe each time
    const seed = Math.floor(Math.random() * 100000);

    const prompt = `
You are a creative professional chef. Given a list of ingredients, generate a unique recipe.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences, no trailing commas.

Use this exact format:
{"dishName": "Name of the dish", "ingredients": ["ingredient 1 with quantity", "ingredient 2 with quantity"], "instructions": ["Step 1", "Step 2"], "cookingTime": "e.g. 30 minutes", "difficultyLevel": "Easy"}

Rules:
- difficultyLevel must be exactly one of: Easy, Medium, Hard
- Do NOT add trailing commas after the last item in any array or object
- Do NOT wrap in markdown code blocks

Ingredients: ${ingredients}
(Variation seed: ${seed})
`;

    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();


    // Clean and parse the JSON response from the AI
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("AI did not return valid JSON:", content);
      return res.status(500).json({ error: "AI returned an unexpected format. Please try again." });
    }

    // Fix common AI JSON issues (trailing commas, etc.)
    const cleanedJson = jsonMatch[0]
      .replace(/,\s*]/g, "]")     // trailing comma before ]
      .replace(/,\s*}/g, "}")     // trailing comma before }
      .replace(/[\r\n]+/g, " ")   // collapse newlines
      .replace(/```json|```/g, ""); // strip code fences

    const recipe = JSON.parse(cleanedJson);

    // Fetch a dish image from Unsplash
    const image = await fetchDishImage(recipe.dishName);

    return res.json({ recipe, image });
  } catch (err) {
    console.error("Error generating recipe:", err.message);

    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: "Failed to parse AI response. Please try again." });
    }

    return res.status(500).json({ error: "Something went wrong while generating the recipe." });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
