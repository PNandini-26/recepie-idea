// Frontend client that calls our backend endpoints
const BASE = 'http://localhost:5000';

export async function searchMealsByIngredients(ingredientsCSV) {
  const url = `${BASE}/api/meals/search?ingredients=${encodeURIComponent(ingredientsCSV)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Meal search failed');
  const data = await res.json();
  return data.meals || [];
}

export async function lookupMealById(id) {
  const url = `${BASE}/api/meals/lookup?id=${encodeURIComponent(id)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Meal lookup failed');
  const data = await res.json();
  return data.meal || null;
}
