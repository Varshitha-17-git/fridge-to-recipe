const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "FridgeChef server is running!",
  });
});

// Recipe API
app.post("/api/recipe", async (req, res) => {
  try {
    const { ingredients } = req.body;

    if (!ingredients || !ingredients.trim()) {
      return res.status(400).json({
        error: "Please provide ingredients.",
      });
    }

    // Convert user input into individual ingredients
    const userIngredients = ingredients
      .toLowerCase()
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    // Use the first ingredient to find possible recipes
    const mainIngredient = userIngredients[0].replace(/\s+/g, "_");

    const filterResponse = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(
        mainIngredient
      )}`
    );

    const filterData = await filterResponse.json();

    if (!filterData.meals) {
      return res.status(404).json({
        error: `No recipe found using "${userIngredients[0]}". Try another ingredient.`,
      });
    }

    // Get a few possible recipes
    const possibleMeals = filterData.meals.slice(0, 10);

    let bestMeal = null;
    let bestScore = -1;

    // Check the full details of each recipe
    for (const meal of possibleMeals) {
      const detailResponse = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
      );

      const detailData = await detailResponse.json();

      if (!detailData.meals) continue;

      const fullMeal = detailData.meals[0];

      // Collect ingredients used in this recipe
      const recipeIngredients = [];

      for (let i = 1; i <= 20; i++) {
        const ingredient = fullMeal[`strIngredient${i}`];

        if (ingredient && ingredient.trim()) {
          recipeIngredients.push(ingredient.toLowerCase().trim());
        }
      }

      // Calculate how many user ingredients match
      let score = 0;

      for (const userIngredient of userIngredients) {
        if (
          recipeIngredients.some(
            (recipeIngredient) =>
              recipeIngredient.includes(userIngredient) ||
              userIngredient.includes(recipeIngredient)
          )
        ) {
          score++;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMeal = fullMeal;
      }
    }

    if (!bestMeal) {
      return res.status(404).json({
        error: "Could not find a suitable recipe.",
      });
    }

    // Build ingredient list
    const ingredientList = [];

    for (let i = 1; i <= 20; i++) {
      const ingredient = bestMeal[`strIngredient${i}`];
      const measure = bestMeal[`strMeasure${i}`];

      if (ingredient && ingredient.trim()) {
        ingredientList.push(
          `${measure ? measure.trim() : ""} ${ingredient.trim()}`
        );
      }
    }

    const recipeText = `
Recipe Name:
${bestMeal.strMeal}

Ingredients:
${ingredientList.join("\n")}

Steps:
${bestMeal.strInstructions}

Cooking Time:
See recipe instructions for cooking details.

Source:
TheMealDB
    `.trim();

    res.json({
      recipe: recipeText,
      image: bestMeal.strMealThumb,
    });
  } catch (error) {
    console.error("Recipe API error:", error);

    res.status(500).json({
      error: "Failed to create recipe.",
    });
  }
});

app.listen(5000, () => {
  console.log("Server running at http://localhost:5000");
});