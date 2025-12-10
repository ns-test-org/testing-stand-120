'use client';

import { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

type Position = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GHOSTS = [
  { color: '#FF0000', name: 'Blinky' },
  { color: '#FFB8FF', name: 'Pinky' },
  { color: '#00FFFF', name: 'Inky' },
  { color: '#FFB851', name: 'Clyde' },
];

export default function PacManGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [pacman, setPacman] = useState<Position>({ x: 10, y: 10 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [nextDirection, setNextDirection] = useState<Direction>('RIGHT');
  const [ghosts, setGhosts] = useState<Position[]>([
    { x: 9, y: 9 },
    { x: 10, y: 9 },
    { x: 11, y: 9 },
    { x: 10, y: 8 },
  ]);
  const [dots, setDots] = useState<Position[]>([]);
  const [mouthOpen, setMouthOpen] = useState(true);

  // Initialize dots
  useEffect(() => {
    const initialDots: Position[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        if (!(x === 10 && y === 10)) {
          initialDots.push({ x, y });
        }
      }
    }
    setDots(initialDots);
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!gameStarted && !gameOver) {
        setGameStarted(true);
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          setNextDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
          setNextDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
          setNextDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
          setNextDirection('RIGHT');
          break;
        case ' ':
          if (gameOver) {
            resetGame();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameStarted, gameOver]);

  // Game loop
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const interval = setInterval(() => {
      setPacman((prev) => {
        let newX = prev.x;
        let newY = prev.y;
        let currentDir = direction;

        // Try to change direction
        const canChangeDirection = () => {
          let testX = prev.x;
          let testY = prev.y;
          
          switch (nextDirection) {
            case 'UP':
              testY = prev.y - 1;
              break;
            case 'DOWN':
              testY = prev.y + 1;
              break;
            case 'LEFT':
              testX = prev.x - 1;
              break;
            case 'RIGHT':
              testX = prev.x + 1;
              break;
          }

          return testX >= 0 && testX < GRID_SIZE && testY >= 0 && testY < GRID_SIZE;
        };

        if (canChangeDirection() && nextDirection !== direction) {
          currentDir = nextDirection;
          setDirection(nextDirection);
        }

        // Move in current direction
        switch (currentDir) {
          case 'UP':
            newY = prev.y - 1;
            break;
          case 'DOWN':
            newY = prev.y + 1;
            break;
          case 'LEFT':
            newX = prev.x - 1;
            break;
          case 'RIGHT':
            newX = prev.x + 1;
            break;
        }

        // Wrap around edges
        if (newX < 0) newX = GRID_SIZE - 1;
        if (newX >= GRID_SIZE) newX = 0;
        if (newY < 0) newY = GRID_SIZE - 1;
        if (newY >= GRID_SIZE) newY = 0;

        // Check collision with dots
        setDots((prevDots) => {
          const newDots = prevDots.filter(
            (dot) => !(dot.x === newX && dot.y === newY)
          );
          if (newDots.length < prevDots.length) {
            setScore((s) => s + 10);
          }
          if (newDots.length === 0) {
            setGameOver(true);
          }
          return newDots;
        });

        return { x: newX, y: newY };
      });

      // Move ghosts
      setGhosts((prevGhosts) =>
        prevGhosts.map((ghost) => {
          const directions: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
          const validMoves = directions.filter((dir) => {
            let testX = ghost.x;
            let testY = ghost.y;

            switch (dir) {
              case 'UP':
                testY--;
                break;
              case 'DOWN':
                testY++;
                break;
              case 'LEFT':
                testX--;
                break;
              case 'RIGHT':
                testX++;
                break;
            }

            return testX >= 0 && testX < GRID_SIZE && testY >= 0 && testY < GRID_SIZE;
          });

          const randomDir = validMoves[Math.floor(Math.random() * validMoves.length)];
          let newX = ghost.x;
          let newY = ghost.y;

          switch (randomDir) {
            case 'UP':
              newY--;
              break;
            case 'DOWN':
              newY++;
              break;
            case 'LEFT':
              newX--;
              break;
            case 'RIGHT':
              newX++;
              break;
          }

          return { x: newX, y: newY };
        })
      );

      setMouthOpen((prev) => !prev);
    }, INITIAL_SPEED);

    return () => clearInterval(interval);
  }, [gameStarted, gameOver, direction, nextDirection]);

  // Check collision with ghosts
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const collision = ghosts.some(
      (ghost) => ghost.x === pacman.x && ghost.y === pacman.y
    );

    if (collision) {
      setGameOver(true);
    }
  }, [pacman, ghosts, gameStarted, gameOver]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw dots
    dots.forEach((dot) => {
      ctx.fillStyle = '#FFB897';
      ctx.beginPath();
      ctx.arc(
        dot.x * CELL_SIZE + CELL_SIZE / 2,
        dot.y * CELL_SIZE + CELL_SIZE / 2,
        3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // Draw Pac-Man
    ctx.fillStyle = '#FFFF00';
    ctx.beginPath();
    
    const centerX = pacman.x * CELL_SIZE + CELL_SIZE / 2;
    const centerY = pacman.y * CELL_SIZE + CELL_SIZE / 2;
    const radius = CELL_SIZE / 2 - 2;
    
    let startAngle = 0;
    let endAngle = Math.PI * 2;
    
    if (mouthOpen) {
      switch (direction) {
        case 'RIGHT':
          startAngle = 0.2 * Math.PI;
          endAngle = 1.8 * Math.PI;
          break;
        case 'LEFT':
          startAngle = 1.2 * Math.PI;
          endAngle = 0.8 * Math.PI;
          break;
        case 'UP':
          startAngle = 1.7 * Math.PI;
          endAngle = 1.3 * Math.PI;
          break;
        case 'DOWN':
          startAngle = 0.7 * Math.PI;
          endAngle = 0.3 * Math.PI;
          break;
      }
    }
    
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.lineTo(centerX, centerY);
    ctx.fill();

    // Draw ghosts
    ghosts.forEach((ghost, index) => {
      const ghostColor = GHOSTS[index].color;
      ctx.fillStyle = ghostColor;
      
      const x = ghost.x * CELL_SIZE;
      const y = ghost.y * CELL_SIZE;
      
      // Ghost body
      ctx.beginPath();
      ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, CELL_SIZE / 2 - 2, Math.PI, 0);
      ctx.lineTo(x + CELL_SIZE - 2, y + CELL_SIZE - 2);
      ctx.lineTo(x + CELL_SIZE - 5, y + CELL_SIZE / 2 + 5);
      ctx.lineTo(x + CELL_SIZE / 2, y + CELL_SIZE - 2);
      ctx.lineTo(x + 5, y + CELL_SIZE / 2 + 5);
      ctx.lineTo(x + 2, y + CELL_SIZE - 2);
      ctx.closePath();
      ctx.fill();
      
      // Ghost eyes
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(x + 7, y + 8, 3, 0, Math.PI * 2);
      ctx.arc(x + 13, y + 8, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(x + 7, y + 8, 1.5, 0, Math.PI * 2);
      ctx.arc(x + 13, y + 8, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [pacman, ghosts, dots, direction, mouthOpen]);

  const resetGame = () => {
    setPacman({ x: 10, y: 10 });
    setDirection('RIGHT');
    setNextDirection('RIGHT');
    setGhosts([
      { x: 9, y: 9 },
      { x: 10, y: 9 },
      { x: 11, y: 9 },
      { x: 10, y: 8 },
    ]);
    const initialDots: Position[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        if (!(x === 10 && y === 10)) {
          initialDots.push({ x, y });
        }
      }
    }
    setDots(initialDots);
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <h1 className="text-4xl font-bold mb-4">PAC-MAN</h1>
      <div className="mb-4 text-2xl">Score: {score}</div>
      
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
          className="border-4 border-blue-600"
        />
        
        {!gameStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
            <div className="text-center">
              <p className="text-xl mb-2">Press any arrow key to start</p>
              <p className="text-sm">Use arrow keys or WASD to move</p>
            </div>
          </div>
        )}
        
        {gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
            <div className="text-center">
              <p className="text-3xl mb-4">
                {dots.length === 0 ? 'YOU WIN!' : 'GAME OVER'}
              </p>
              <p className="text-xl mb-4">Final Score: {score}</p>
              <p className="text-sm">Press SPACE to play again</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 text-center text-sm text-gray-400">
        <p>Eat all the dots while avoiding the ghosts!</p>
      </div>
    </div>
  );
}

