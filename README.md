# 🍳 AI Recipe Generator

A simple and fun AI-powered web app that generates recipes based on the ingredients you have at home.

Instead of searching through multiple recipe websites, you can just enter your ingredients and let AI create a recipe instantly.

This project was built as a learning and experimentation project to explore **AI APIs, backend integration, and modern UI features**.

---
# Live Demo 

[🚀 Try the Live App](https://ai-recipe-generator-1-99xn.onrender.com)


# ✨ Features

## 🤖 AI Recipe Generation
Generate complete recipes from a list of ingredients using Google's Gemini AI models.

## 🧠 Multiple AI Models
Users can choose which AI model to use:

- Auto (Recommended)
- Gemini 2.5 Flash
- Gemini 3 Flash
- Gemini 2.5 Flash Lite
- Gemini 3.1 Flash Lite

If one model reaches its limit, the system can automatically switch to another model.

## 🧾 Structured Recipe Output
Recipes include:

- Title  
- Ingredients list  
- Step-by-step cooking instructions  

## 🖼 Ingredient Suggestions
As the user types ingredients, the app provides suggestions to make input faster and easier.

Some ingredients may also display images to make the interface more visual and user friendly.

## ⚡ Simple and Clean UI
The interface focuses on usability:

- Ingredient input field  
- Ingredient suggestions dropdown  
- AI model selector  
- Generate recipe button  
- Recipe output display  

---
# 📸 Screenshots

## Main Interface
![Main UI](mainarea.png)

## Ingredient Suggestions
![Ingredient Suggestions](suggestion.png)

## Generated Recipe
![Generated Recipe](recipe1.png)
![Generated Recipe](recipe2.png)

---

# 🏗 Tech Stack

## Frontend
- HTML
- CSS
- JavaScript

## Backend
- Node.js
- Express.js

## AI
- Google Gemini API

---

# 🔄 How It Works

1. User enters ingredients.
2. Ingredient suggestions appear while typing.
3. User selects an AI model or uses **Auto mode**.
4. The frontend sends ingredients and selected model to the backend.
5. The backend sends a request to the Gemini API.
6. The AI generates a recipe based on the ingredients.
7. The recipe is returned and displayed in the interface.

---

# ⚠️ Current Limitations

This project uses the **Gemini free tier**, which has limits such as:

- Requests per minute
- Requests per day
- Token limits

If a model reaches its limit, switching models may help avoid failures.

---

# 🚀 Future Improvements

Possible improvements for the project:

- Generate **AI food images** for recipes
- Save favorite recipes
- Add cooking difficulty levels
- Add cooking time estimation
- Support dietary filters (vegan, gluten-free, etc.)
- Improve ingredient recognition
- Better UI animations and design
- User accounts and recipe history

---

# 🎯 Purpose of This Project

This project was mainly built to practice:

- Working with AI APIs
- Handling API rate limits
- Backend and frontend integration
- Improving user experience with AI tools

It is intended as a **fun prototype and learning project**, not a full production product.

---

# ❤️ Acknowledgements

- Google Gemini API
- Open source developer community

