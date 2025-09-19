import React, { useState } from "react";
import "./App.css";

const suits = ["S", "H", "D", "C"];
const values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

const suitMap = {
  S: "spades",
  H: "hearts",
  D: "diamonds",
  C: "clubs"
};

const cardValueMap = {
  A: 14,
  K: 13,
  Q: 12,
  J: 11
};
values.forEach((val) => {
  if (!cardValueMap[val]) cardValueMap[val] = parseInt(val);
});

const createDeck = () => {
  let deck = [];
  suits.forEach((suit) => {
    values.forEach((value) => {
      deck.push(`${suitMap[suit]}_${value}`); 
    });
  });
  return deck;
};

const calculateHandValue = (cards) => {
  return cards.reduce((sum, card) => {
    const parts = card.split("_"); 
    const value = parts[1];
    return sum + cardValueMap[value];
  }, 0);
};

export default function App() {
  const [player1, setPlayer1] = useState([]);
  const [player2, setPlayer2] = useState([]);
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [round, setRound] = useState(1);
  const maxRounds = 8;
  const [gameOver, setGameOver] = useState(false);
  const [overallWinner, setOverallWinner] = useState("");
  const [deck, setDeck] = useState(createDeck());

  const getUniqueCards = (deck, count) => {
    let cards = [];
    let used = new Set();
    while (cards.length < count && deck.length > 0) {
      const idx = Math.floor(Math.random() * deck.length);
      const card = deck[idx];
      if (!used.has(card)) {
        cards.push(card);
        used.add(card);
        deck.splice(idx, 1);
      }
    }
    return cards;
  };

  const drawCards = async () => {
    if (drawing || gameOver) return;
    if (round > maxRounds) return;
    if (deck.length < 6) {
      setGameOver(true);
      if (score1 > score2) {
        setOverallWinner("Player 1 wins the game!");
      } else if (score2 > score1) {
        setOverallWinner("Player 2 wins the game!");
      } else {
        setOverallWinner("It's a tie!");
      }
      return;
    }
    setDrawing(true);
    let newDeck = [...deck];
    let p1 = [];
    let p2 = [];
    for (let i = 0; i < 3; i++) {
      if (newDeck.length < 2) break;
      const card1 = getUniqueCards(newDeck, 1)[0];
      p1.push(card1);
      setPlayer1([...p1]);
      await new Promise((res) => setTimeout(res, 500));
      const card2 = getUniqueCards(newDeck, 1)[0];
      p2.push(card2);
      setPlayer2([...p2]);
      await new Promise((res) => setTimeout(res, 500));
    }
    setDeck(newDeck);
    const p1Value = calculateHandValue(p1);
    const p2Value = calculateHandValue(p2);
    if (p1Value > p2Value) {
      setScore1((prev) => prev + 1);
    } else if (p2Value > p1Value) {
      setScore2((prev) => prev + 1);
    }
    if (round === maxRounds) {
      setGameOver(true);
      if (score1 + (p1Value > p2Value ? 1 : 0) > score2 + (p2Value > p1Value ? 1 : 0)) {
        setOverallWinner("Player 1 wins the game!");
      } else if (score2 + (p2Value > p1Value ? 1 : 0) > score1 + (p1Value > p2Value ? 1 : 0)) {
        setOverallWinner("Player 2 wins the game!");
      } else {
        setOverallWinner("It's a tie!");
      }
      return;
    }
    setRound((prev) => prev + 1);
    setDrawing(false);
  };

  return (
    <div className="game-container">
      <h1 className="game-title">Three Cards Game</h1>
  <div style={{ fontSize: "1.2rem", marginBottom: "12px" }}>Round: {round} / {maxRounds}</div>
      {gameOver && (
        <div style={{ fontWeight: "bold", color: "#d97706", fontSize: "1.3rem", marginBottom: "16px" }}>{overallWinner}</div>
      )}
      <div className="players-row">
        <div className="player-box">
          <div className="player-name-box">
            <h2 className="player-name">Player 1: Points: {score1}</h2>
          </div>
          <div className="cards-row">
            {player1.map((card, idx) => (
              <img
                key={idx}
                src={`/images/${card}.png`}
                alt={card}
                className="card-img"
              />
            ))}
          </div>
        </div>
        <div className="player-box">
          <div className="player-name-box">
            <h2 className="player-name">Player 2 - Points: {score2}</h2>
          </div>
          <div className="cards-row">
            {player2.map((card, idx) => (
              <img
                key={idx}
                src={`/images/${card}.png`}
                alt={card}
                className="card-img"
              />
            ))}
          </div>
        </div>
      </div>
      <button
        onClick={drawCards}
        disabled={drawing || gameOver}
        className="draw-btn"
      >
        {gameOver ? "Game Over" : drawing ? "Drawing..." : "Draw Cards"}
      </button>
    </div>
  );
}
