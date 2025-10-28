import React from 'react';

export default function RecipeModal({ recipe, onClose }) {
  if (!recipe) return null;

  // gather ingredients + measures
  const ingr = [];
  for (let i = 1; i <= 20; i++) {
    const name = recipe[`strIngredient${i}`];
    const measure = recipe[`strMeasure${i}`] || '';
    if (name && name.trim()) ingr.push({ name: name.trim(), measure: measure.trim() });
  }

  return (
    <div className="recipe-modal" role="dialog" aria-modal="true">
      <div className="modal-inner">
        <button onClick={onClose} style={{float:'right', background:'transparent', border:'none', fontSize:18}}>✕</button>
        <h2>{recipe.strMeal}</h2>
        <img src={recipe.strMealThumb} alt={recipe.strMeal} style={{width:'100%', maxHeight:300, objectFit:'cover', borderRadius:8}} />
        <h3>Ingredients</h3>
        <div className="ingredients">
          {ingr.map((i, idx) => <div key={idx} className="ingredient-pill">{i.measure} {i.name}</div>)}
        </div>
        <h3>Instructions</h3>
        <p style={{whiteSpace:'pre-wrap'}}> {recipe.strInstructions} </p>
        {recipe.strYoutube && (
          <>
            <h3>Video</h3>
            <a href={recipe.strYoutube} target="_blank" rel="noreferrer">Watch on YouTube</a>
          </>
        )}
      </div>
    </div>
  );
}
