import React, { useState, useRef } from 'react';
import CardSwap, { Card } from './components/CardSwap';
import facts from './data/facts';
import './App.css';

const getFactIcon = (idx) => {
  const icons = [
    '🍯', // Honey (Egypt tombs)
    '🪐', // Venus (day vs year)
    '🐙', // Octopus (3 hearts)
    '🗼', // Eiffel Tower (growing)
    '🍌', // Bananas (berries)
    '🦩', // Flamingos (flamboyance)
    '⚔️', // Zanzibar war (shortest)
    '🚀', // Cleopatra Moon landing
    '🦈', // Sharks older than trees
    '♟️'  // Chess iterations (chess pawn)
  ];
  return icons[idx % icons.length] || '💡';
};

const App = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const cardSwapRef = useRef(null);

  const triggerNext = () => {
    cardSwapRef.current?.swap();
  };

  return (
    <div className="app-container">
      <div className="bg-glow"></div>
      
      <div className="header">
        <h1>Fun Facts</h1>
        <p className="subtitle">Discover amazing snippets of knowledge from around the universe</p>
      </div>

      <div className="card-container">
        <CardSwap
          ref={cardSwapRef}
          width={500}
          height={320}
          cardDistance={50}
          verticalDistance={20}
          delay={6000}
          pauseOnHover={true}
          onActiveIndexChange={setActiveIndex}
        >
          {facts.map((fact, idx) => (
            <Card key={idx} className="premium-fact-card">
              <div className="card-bg-glow"></div>
              <div className="card-header">
                <span className="card-badge">FACT #{idx + 1}</span>
                <span className="card-icon">{getFactIcon(idx)}</span>
              </div>
              <div className="card-body">
                <p>{fact}</p>
              </div>
              <div className="card-footer">
                <span className="click-hint">
                  <span className="click-hint-dot"></span> Click card to swap
                </span>
              </div>
            </Card>
          ))}
        </CardSwap>
      </div>

      <div className="controls">
        <span className="counter-badge">{activeIndex + 1} / {facts.length}</span>
        <button className="nav-btn next" onClick={triggerNext}>
          Next Fact &rarr;
        </button>
      </div>
    </div>
  );
};

export default App;
