import React, { useState } from 'react';
import SearchBar from './componenets/SearchBar';
import RecipeGrid from './componenets/RecipeGrid';
import RecipeModal from './componenets/RecipeModal';
import { searchMealsByIngredients, lookupMealById } from './api/mealsClient';
import { askLLM } from './api/llmClient';

export default function App(){
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [selectedRecipes, setSelectedRecipes] = useState([]);
  const [shoppingText, setShoppingText] = useState('');
  const [showShopping, setShowShopping] = useState(false);

  async function handleSearch(ingredientsCSV){
    setError('');
    setShoppingText('');
    setShowShopping(false);
    setRecipes([]);
    setLoading(true);
    try {
      const meals = await searchMealsByIngredients(ingredientsCSV);
      setRecipes(meals || []);
      if (!meals || meals.length === 0) setError('No recipes found. Try different ingredients or fewer ingredients.');
    } catch (e) {
      console.error(e);
      setError('Search failed. Check your network or backend.');
    } finally {
      setLoading(false);
    }
  }

  async function openRecipe(mealId){
    setError(''); setLoading(true);
    try {
      const meal = await lookupMealById(mealId);
      setSelectedRecipe(meal);
    } catch (e) {
      console.error(e);
      setError('Failed to load recipe details.');
    } finally {
      setLoading(false);
    }
  }

  function toggleSelectRecipe(meal){
    setSelectedRecipes(prev=>{
      const exists = prev.find(p => p.idMeal === meal.idMeal);
      if (exists) return prev.filter(p => p.idMeal !== meal.idMeal);
      return [...prev, meal];
    });
  }

  async function generateShopping() {
    if (selectedRecipes.length === 0) { setError('Select at least one recipe to generate a shopping list.'); return; }
    setError(''); setShowShopping(true);
    setShoppingText('Generating shopping list...');
    try {
      // Fetch full details for each selected (to gather ingredients)
      const details = await Promise.all(selectedRecipes.map(s => lookupMealById(s.idMeal)));
      const prompt = buildShoppingPrompt(details);
      const text = await askLLM(prompt, 400);
      setShoppingText(text);
    } catch (e) {
      console.error(e);
      setShoppingText('Failed to generate shopping list.');
    }
  }

  function buildShoppingPrompt(details) {
    // Build a clear LLM prompt
    let out = `Create a consolidated shopping list from the following recipes. Group duplicate items, merge quantities where possible, and format as bullets.\n\n`;
    details.forEach(d => {
      out += `Title: ${d.strMeal}\nIngredients:\n`;
      for (let i=1;i<=20;i++){
        const ing = d[`strIngredient${i}`];
        const meas = d[`strMeasure${i}`] || '';
        if (ing && ing.trim()) out += `- ${meas} ${ing}\n`;
      }
      out += `\n`;
    });
    out += `\nReturn only the shopping list bullets.`;
    return out;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Recipe Ideas 🍳</h1>
        <p className="subtitle">Type ingredients you have — find recipes. Select recipes and generate a consolidated shopping list using an LLM.</p>
      </header>

      <main>
        <SearchBar onSearch={handleSearch} />
       
        {error && <div className="error">{error}</div>}
        {loading && <div className="loading">Loading…</div>}

        <div className="controls">
          <button className="btn" onClick={generateShopping}>Generate Shopping List (LLM)</button>
          <button className="btn-muted" onClick={() => { setSelectedRecipes([]); setShoppingText(''); setShowShopping(false); }}>Clear selection</button>
        </div>

        {showShopping && (
          <section style={{margin:'12px 0'}}>
            <h3>Shopping List</h3>
            <div className="shopping-box">{shoppingText}</div>
          </section>
        )}

        <RecipeGrid
          recipes={recipes}
          onOpen={openRecipe}
          onToggleSelect={toggleSelectRecipe}
          selectedRecipes={selectedRecipes}
        />

        <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
      </main>

      <footer className="footer">Built with TheMealDB + OpenAI</footer>
    </div>
  );
}
