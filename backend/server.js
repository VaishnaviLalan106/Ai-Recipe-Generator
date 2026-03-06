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

// Serve frontend static files
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Initialize OpenAI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// POST /generate-recipe
app.post("/generate-recipe", async (req, res) => {
  const { ingredients } = req.body;

  if (!ingredients || ingredients.trim().length === 0) {
    return res.status(400).json({ error: "Please provide at least one ingredient." });
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const prompt = `
You are a professional chef. Given a list of ingredients, generate a recipe.

Respond ONLY with valid JSON in this exact format:

{
  "dishName": "Name of the dish",
  "ingredients": ["ingredient 1 with quantity", "ingredient 2 with quantity"],
  "instructions": ["Step 1 description", "Step 2 description"],
  "cookingTime": "e.g. 30 minutes",
  "difficultyLevel": "Easy | Medium | Hard"
}

Ingredients: ${ingredients}
`;

    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();


    // Parse the JSON response from the AI
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const recipe = JSON.parse(jsonMatch[0]);


    return res.json({ recipe });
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
