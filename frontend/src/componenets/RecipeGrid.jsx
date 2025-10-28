import React from 'react';
import RecipeCard from './RecipeCard';

export default function RecipeGrid({ recipes = [], onOpen, onToggleSelect, selectedRecipes = [] }) {
  return (
    <section className="grid" aria-live="polite">
      {recipes.length === 0 && <div style={{gridColumn: '1/-1', color:'#374151'}}>No recipes to display</div>}
      {recipes.map(m => (
        <RecipeCard
          key={m.idMeal}
          meal={m}
          onOpen={onOpen}
          onToggleSelect={onToggleSelect}
          isSelected={selectedRecipes.some(s => s.idMeal === m.idMeal)}
        />
      ))}
    </section>
  );
}
