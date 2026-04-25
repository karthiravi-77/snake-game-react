import React, { useEffect, useRef, useState } from 'react';

const BOARD_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const MOVE_INTERVAL = 120;

const getRandomFood = (snake) => {
  const occupied = new Set(snake.map((segment) => `${segment.x}-${segment.y}`));
  let x;
  let y;

  do {
    x = Math.floor(Math.random() * BOARD_SIZE);
    y = Math.floor(Math.random() * BOARD_SIZE);
  } while (occupied.has(`${x}-${y}`));

  return { x, y };
};

const SnakeGame = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(() => getRandomFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const directionRef = useRef(direction);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (gameOver) return;
      const { key } = event;
      const current = directionRef.current;

      if (key === 'ArrowUp' && current.y === 0) {
        setDirection({ x: 0, y: -1 });
      }
      if (key === 'ArrowDown' && current.y === 0) {
        setDirection({ x: 0, y: 1 });
      }
      if (key === 'ArrowLeft' && current.x === 0) {
        setDirection({ x: -1, y: 0 });
      }
      if (key === 'ArrowRight' && current.x === 0) {
        setDirection({ x: 1, y: 0 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver) return;

    const intervalId = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const nextDirection = directionRef.current;
        const nextHead = {
          x: (head.x + nextDirection.x + BOARD_SIZE) % BOARD_SIZE,
          y: (head.y + nextDirection.y + BOARD_SIZE) % BOARD_SIZE,
        };

        if (nextDirection.x === 0 && nextDirection.y === 0) {
          return prevSnake;
        }

        const hitSelf = prevSnake.some(
          (segment) => segment.x === nextHead.x && segment.y === nextHead.y
        );
        if (hitSelf) {
          setGameOver(true);
          return prevSnake;
        }

        const ateFood = nextHead.x === food.x && nextHead.y === food.y;
        const nextSnake = [nextHead, ...prevSnake];

        if (!ateFood) {
          nextSnake.pop();
        }

        if (ateFood) {
          setScore((prevScore) => prevScore + 1);
          setFood(getRandomFood(nextSnake));
        }

        return nextSnake;
      });
    }, MOVE_INTERVAL);

    return () => clearInterval(intervalId);
  }, [food, gameOver]);

  const handleRestart = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(getRandomFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="snake-game">
      <div className="snake-game-header">
        <div>
          <h1>Snake Game</h1>
          <p>Use the arrow keys to move the snake. Eat the red food, avoid the snake body.</p>
        </div>
        <div className="snake-game-stats">
          <div>Score: {score}</div>
          <div>Status: {gameOver ? 'Game Over' : 'Playing'}</div>
        </div>
      </div>

      <div className="board" role="group" aria-label="Snake game board">
        {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => {
          const x = index % BOARD_SIZE;
          const y = Math.floor(index / BOARD_SIZE);
          const isSnake = snake.some((segment) => segment.x === x && segment.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={`${x}-${y}`}
              className={`cell ${isSnake ? 'snake' : ''} ${isHead ? 'head' : ''} ${isFood ? 'food' : ''}`}
            />
          );
        })}
      </div>

      <div className="snake-game-controls">
        <button type="button" onClick={handleRestart}>
          {gameOver ? 'Restart' : 'Reset'}
        </button>
        <div className="controls-text">Press arrow keys to steer</div>
      </div>
    </div>
  );
};

export default SnakeGame;
