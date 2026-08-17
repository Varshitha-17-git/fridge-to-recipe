import { useState } from 'react'
import './App.css'

function App() {
  const [ingredients, setIngredients] = useState('')
  const [recipe, setRecipe] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!ingredients.trim()) {
      alert('Please enter some ingredients!')
      return
    }

    setLoading(true)
    setRecipe('')

    try {
      const response = await fetch('http://localhost:5000/api/recipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ingredients: ingredients,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong')
      }

      setRecipe(data.recipe)
    } catch (error) {
      console.error(error)
      alert('Could not create the recipe. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🥕 FridgeChef</h1>
        <p>Turn your leftover ingredients into delicious recipes.</p>
      </header>

      <main className="main">
        <section className="input-card">
          <h2>What's in your fridge?</h2>

          <p>
            Enter the ingredients you have, and our AI will create a recipe
            for you.
          </p>

          <form onSubmit={handleSubmit}>
            <textarea
              value={ingredients}
              onChange={(event) => setIngredients(event.target.value)}
              placeholder="Example: tomato, onion, potato, eggs, rice..."
              rows="5"
            />

            <button type="submit" disabled={loading}>
              {loading ? '🍳 Creating Recipe...' : '✨ Create Recipe'}
            </button>
          </form>

          {recipe && (
            <div className="recipe-result">
              <h2>🍽️ Your Recipe</h2>
              <p>{recipe}</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App