import React from 'react';
import './FactCard.css';

const FactCard = ({ fact, onPrev, onNext }) => (
  <div className="fact-wrapper">
    <button className="nav-btn" onClick={onPrev}>&#8592;</button>
    <div className="fact-card">
      <p>{fact}</p>
    </div>
    <button className="nav-btn" onClick={onNext}>&#8594;</button>
  </div>
);

export default FactCard;
