import React, { useState, useEffect, useCallback } from 'react'
import './App.css'

const GRID_SIZE = 20
const INITIAL_SNAKE = [{ x: 10, y: 10 }]
const INITIAL_FOOD = { x: 15, y: 15 }
const INITIAL_DIRECTION = { x: 0, y: -1 }
const GAME_SPEED = 150

function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE)
  const [food, setFood] = useState(INITIAL_FOOD)
  const [direction, setDirection] = useState(INITIAL_DIRECTION)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)

  // Generate random food position
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    }
    
    // Make sure food doesn't spawn on snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)
    if (isOnSnake) {
      return generateFood()
    }
    
    return newFood
  }, [snake])

  // Check collision with walls or self
  const checkCollision = useCallback((head) => {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true
    }
    
    // Self collision
    return snake.some(segment => segment.x === head.x && segment.y === head.y)
  }, [snake])

  // Move snake
  const moveSnake = useCallback(() => {
    if (gameOver || !gameStarted) return

    setSnake(prevSnake => {
      const newSnake = [...prevSnake]
      const head = { ...newSnake[0] }
      
      // Move head
      head.x += direction.x
      head.y += direction.y
      
      // Check collision
      if (checkCollision(head)) {
        setGameOver(true)
        return prevSnake
      }
      
      newSnake.unshift(head)
      
      // Check if food is eaten
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 10)
        setFood(generateFood())
      } else {
        newSnake.pop()
      }
      
      return newSnake
    })
  }, [direction, food, gameOver, gameStarted, checkCollision, generateFood])

  // Handle keyboard input
  const handleKeyPress = useCallback((e) => {
    if (!gameStarted) {
      setGameStarted(true)
      return
    }

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault()
        setDirection(prev => prev.y === 1 ? prev : { x: 0, y: -1 })
        break
      case 'ArrowDown':
        e.preventDefault()
        setDirection(prev => prev.y === -1 ? prev : { x: 0, y: 1 })
        break
      case 'ArrowLeft':
        e.preventDefault()
        setDirection(prev => prev.x === 1 ? prev : { x: -1, y: 0 })
        break
      case 'ArrowRight':
        e.preventDefault()
        setDirection(prev => prev.x === -1 ? prev : { x: 1, y: 0 })
        break
      default:
        break
    }
  }, [gameStarted])

  // Handle arrow button clicks
  const handleArrowClick = (newDirection) => {
    if (!gameStarted) {
      setGameStarted(true)
    }
    
    setDirection(prev => {
      // Prevent moving in opposite direction
      if (newDirection.x === -prev.x && newDirection.y === -prev.y) {
        return prev
      }
      return newDirection
    })
  }

  // Reset game
  const resetGame = () => {
    setSnake(INITIAL_SNAKE)
    setFood(INITIAL_FOOD)
    setDirection(INITIAL_DIRECTION)
    setGameOver(false)
    setScore(0)
    setGameStarted(false)
  }

  // Game loop
  useEffect(() => {
    const gameInterval = setInterval(moveSnake, GAME_SPEED)
    return () => clearInterval(gameInterval)
  }, [moveSnake])

  // Keyboard event listener
  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress)
    return () => document.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  return (
    <div className="app">
      <div className="game-container">
        <div className="header">
          <h1>🐍 Snake Game</h1>
          <div className="score">Score: {score}</div>
        </div>
        
        <div className="game-board">
          {Array.from({ length: GRID_SIZE }, (_, y) => (
            <div key={y} className="row">
              {Array.from({ length: GRID_SIZE }, (_, x) => {
                const isSnake = snake.some(segment => segment.x === x && segment.y === y)
                const isHead = snake[0]?.x === x && snake[0]?.y === y
                const isFood = food.x === x && food.y === y
                
                return (
                  <div
                    key={x}
                    className={`cell ${isSnake ? 'snake' : ''} ${isHead ? 'head' : ''} ${isFood ? 'food' : ''}`}
                  />
                )
              })}
            </div>
          ))}
        </div>

        {!gameStarted && (
          <div className="start-screen">
            <h2>Press any arrow key or tap an arrow button to start!</h2>
          </div>
        )}

        {gameOver && (
          <div className="game-over">
            <h2>Game Over!</h2>
            <p>Final Score: {score}</p>
            <button onClick={resetGame} className="reset-btn">
              Play Again
            </button>
          </div>
        )}

        <div className="controls">
          <div className="arrow-controls">
            <button
              className="arrow-btn up"
              onClick={() => handleArrowClick({ x: 0, y: -1 })}
              aria-label="Move Up"
            >
              ↑
            </button>
            <div className="horizontal-controls">
              <button
                className="arrow-btn left"
                onClick={() => handleArrowClick({ x: -1, y: 0 })}
                aria-label="Move Left"
              >
                ←
              </button>
              <button
                className="arrow-btn right"
                onClick={() => handleArrowClick({ x: 1, y: 0 })}
                aria-label="Move Right"
              >
                →
              </button>
            </div>
            <button
              className="arrow-btn down"
              onClick={() => handleArrowClick({ x: 0, y: 1 })}
              aria-label="Move Down"
            >
              ↓
            </button>
          </div>
        </div>

        <div className="instructions">
          <p>Use arrow keys or tap the buttons to control the snake</p>
          <p>Eat the food to grow and increase your score!</p>
        </div>
      </div>
    </div>
  )
}

export default App 