import React from 'react';

export default function RecipeCard({ meal, onOpen, onToggleSelect, isSelected }) {
  return (
    <div className="card" role="article">
      <img src={meal.strMealThumb} alt={meal.strMeal} />
      <div className="card-body">
        <h4>{meal.strMeal}</h4>
        <p>ID: {meal.idMeal}</p>
        <div className="card-actions">
          <button className="btn" onClick={() => onOpen(meal.idMeal)}>View</button>
          <button className="btn-muted" onClick={() => onToggleSelect(meal)}>{isSelected ? 'Deselect' : 'Select'}</button>
        </div>
      </div>
    </div>
  );
}
