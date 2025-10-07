import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [studentName, setStudentName] = useState('')
  const [gameCode, setGameCode] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState('')

  useEffect(() => {
    if (gameCode && studentName) {
      const channel = supabase
        .channel(`game:${gameCode}`)
        .on('broadcast', { event: 'game_update' }, (payload) => {
          setCurrentQuestion(payload.payload)
        })
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }
  }, [gameCode, studentName])

  const joinGame = async () => {
    if (!studentName || !gameCode) return

    const { data, error } = await supabase
      .from('students')
      .insert([
        { name: studentName, game_code: gameCode, connected_at: new Date() }
      ])

    if (!error) {
      setIsConnected(true)
    }
  }

  const submitAnswer = async () => {
    if (!selectedAnswer) return

    await supabase
      .from('answers')
      .insert([
        {
          student_name: studentName,
          game_code: gameCode,
          answer: selectedAnswer,
          question_id: currentQuestion?.id,
          submitted_at: new Date()
        }
      ])

    setSelectedAnswer('')
  }

  if (!isConnected) {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h1>Student Remote</h1>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="Your name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            style={{ padding: '10px', marginRight: '10px', fontSize: '16px' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="Game code"
            value={gameCode}
            onChange={(e) => setGameCode(e.target.value)}
            style={{ padding: '10px', marginRight: '10px', fontSize: '16px' }}
          />
        </div>
        <button 
          onClick={joinGame}
          style={{ 
            padding: '10px 20px', 
            fontSize: '16px', 
            backgroundColor: '#007cba', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px' 
          }}
        >
          Join Game
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Welcome, {studentName}!</h1>
      <h2>Game Code: {gameCode}</h2>
      
      {currentQuestion ? (
        <div>
          <h3>{currentQuestion.question}</h3>
          {currentQuestion.options?.map((option, index) => (
            <div key={index} style={{ margin: '10px 0' }}>
              <button
                onClick={() => setSelectedAnswer(option)}
                style={{
                  padding: '15px',
                  fontSize: '16px',
                  width: '100%',
                  backgroundColor: selectedAnswer === option ? '#007cba' : '#f0f0f0',
                  color: selectedAnswer === option ? 'white' : 'black',
                  border: '1px solid #ccc',
                  borderRadius: '5px'
                }}
              >
                {option}
              </button>
            </div>
          ))}
          <button
            onClick={submitAnswer}
            disabled={!selectedAnswer}
            style={{
              padding: '15px 30px',
              fontSize: '16px',
              backgroundColor: selectedAnswer ? '#28a745' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              marginTop: '20px'
            }}
          >
            Submit Answer
          </button>
        </div>
      ) : (
        <p>Waiting for the next question...</p>
      )}
    </div>
  )
}