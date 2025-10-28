import React, { useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(value);
  }

  return (
    <form onSubmit={handleSubmit} className="searchbar" role="search">
      <input
        aria-label="ingredients"
        placeholder="Enter ingredients (comma separated). e.g., chicken, onion, garlic"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button className="btn" type="submit">Search</button>
    </form>
  );
}
