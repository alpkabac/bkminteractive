-- Create students table to track who's connected
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  game_code TEXT NOT NULL,
  connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create answers table to store student responses
CREATE TABLE answers (
  id SERIAL PRIMARY KEY,
  student_name TEXT NOT NULL,
  game_code TEXT NOT NULL,
  question_id TEXT,
  answer TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create games table to track active games
CREATE TABLE games (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Create questions table for game questions
CREATE TABLE questions (
  id SERIAL PRIMARY KEY,
  game_code TEXT NOT NULL,
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answer TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE students;
ALTER PUBLICATION supabase_realtime ADD TABLE answers;
ALTER PUBLICATION supabase_realtime ADD TABLE games;
ALTER PUBLICATION supabase_realtime ADD TABLE questions;

-- Create indexes for better performance
CREATE INDEX idx_students_game_code ON students(game_code);
CREATE INDEX idx_answers_game_code ON answers(game_code);
CREATE INDEX idx_answers_question_id ON answers(question_id);
CREATE INDEX idx_questions_game_code ON questions(game_code);