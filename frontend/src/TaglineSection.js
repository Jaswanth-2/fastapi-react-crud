import React from 'react';
import './TaglineSection.css';

function TaglineSection({ title, subtitle }) {
  return (
    <div className="tagline-container">
      <h1 className="tagline-title">{title}</h1>
      {subtitle && <p className="tagline-subtitle">{subtitle}</p>}
      <div className="tagline-divider"></div>
    </div>
  );
}

export default TaglineSection;