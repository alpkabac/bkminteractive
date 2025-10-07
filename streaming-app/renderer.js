const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'YOUR_SUPABASE_URL'
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'
const supabase = createClient(supabaseUrl, supabaseKey)

let currentGameCode = null
let studentsChannel = null
let answersChannel = null
let connectedStudents = new Set()
let currentAnswers = {}

function updateConnectionStatus(status) {
    document.getElementById('connectionStatus').textContent = status
    document.getElementById('connectionStatus').style.color = status === 'Connected' ? '#4CAF50' : '#f44336'
}

function generateGameCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase()
}

async function createGame() {
    const gameCode = generateGameCode()
    document.getElementById('gameCode').value = gameCode
    
    const { data, error } = await supabase
        .from('games')
        .insert([{ code: gameCode, name: `Game ${gameCode}` }])
    
    if (!error) {
        connectToGame()
    } else {
        alert('Error creating game: ' + error.message)
    }
}

async function connectToGame() {
    const gameCode = document.getElementById('gameCode').value
    if (!gameCode) {
        alert('Please enter a game code')
        return
    }

    if (studentsChannel) {
        supabase.removeChannel(studentsChannel)
    }
    if (answersChannel) {
        supabase.removeChannel(answersChannel)
    }

    currentGameCode = gameCode
    document.getElementById('currentGame').textContent = gameCode

    studentsChannel = supabase
        .channel(`students:${gameCode}`)
        .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'students',
            filter: `game_code=eq.${gameCode}`
        }, (payload) => {
            addStudent(payload.new)
        })
        .subscribe()

    answersChannel = supabase
        .channel(`answers:${gameCode}`)
        .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'answers',
            filter: `game_code=eq.${gameCode}`
        }, (payload) => {
            addAnswer(payload.new)
        })
        .subscribe()

    loadExistingStudents()
    updateConnectionStatus('Connected')
}

async function loadExistingStudents() {
    if (!currentGameCode) return

    const { data: students } = await supabase
        .from('students')
        .select('*')
        .eq('game_code', currentGameCode)
        .order('connected_at', { ascending: true })

    students?.forEach(student => addStudent(student))
}

function addStudent(student) {
    if (connectedStudents.has(student.name)) return
    
    connectedStudents.add(student.name)
    updateStudentCount()
    
    const studentsList = document.getElementById('studentsList')
    const studentElement = document.createElement('div')
    studentElement.style.padding = '5px'
    studentElement.style.borderBottom = '1px solid #444'
    studentElement.textContent = `${student.name} (joined ${new Date(student.connected_at).toLocaleTimeString()})`
    studentElement.id = `student-${student.name}`
    studentsList.appendChild(studentElement)
}

function addAnswer(answer) {
    if (!currentAnswers[answer.answer]) {
        currentAnswers[answer.answer] = 0
    }
    currentAnswers[answer.answer]++
    updateAnswerDisplay()
    updateAnswerCount()
}

function updateStudentCount() {
    document.getElementById('studentCount').textContent = connectedStudents.size
}

function updateAnswerCount() {
    const total = Object.values(currentAnswers).reduce((sum, count) => sum + count, 0)
    document.getElementById('answerCount').textContent = total
}

function updateAnswerDisplay() {
    const answersGrid = document.getElementById('answersGrid')
    answersGrid.innerHTML = ''
    
    Object.entries(currentAnswers).forEach(([answer, count]) => {
        const answerElement = document.createElement('div')
        answerElement.className = 'answer-option'
        answerElement.innerHTML = `
            ${answer}
            <div class="answer-count">${count}</div>
        `
        answersGrid.appendChild(answerElement)
    })
}

async function sendQuestion() {
    if (!currentGameCode) {
        alert('Please connect to a game first')
        return
    }

    const questionText = document.getElementById('questionText').value
    const options = [
        document.getElementById('option1').value,
        document.getElementById('option2').value,
        document.getElementById('option3').value,
        document.getElementById('option4').value
    ].filter(option => option.trim() !== '')

    if (!questionText || options.length < 2) {
        alert('Please enter a question and at least 2 options')
        return
    }

    const questionId = Date.now().toString()
    const questionData = {
        id: questionId,
        question: questionText,
        options: options
    }

    await supabase
        .from('questions')
        .insert([{
            game_code: currentGameCode,
            question_text: questionText,
            options: options
        }])

    const channel = supabase.channel(`game:${currentGameCode}`)
    await channel.send({
        type: 'broadcast',
        event: 'game_update',
        payload: questionData
    })

    document.getElementById('currentQuestionDisplay').style.display = 'block'
    document.getElementById('displayQuestion').textContent = questionText
    
    clearAnswers()
}

function clearAnswers() {
    currentAnswers = {}
    updateAnswerDisplay()
    updateAnswerCount()
}

updateConnectionStatus('Disconnected')