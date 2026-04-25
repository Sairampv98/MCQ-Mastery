import { randomizeOptions } from '../src/utils/parser';
import { Question } from '../src/types';

function makeQuestion(id: number): Question {
  return {
    id,
    text: `Question ${id}`,
    options: { A: 'optA', B: 'optB', C: 'optC', D: 'optD' },
    correctAnswer: 'A'
  };
}

const questions: Question[] = Array.from({ length: 30 }, (_, i) => makeQuestion(i + 1));

const randomized = questions.map(q => randomizeOptions(q));

// Simulate responses selecting the correct (randomized) option for each question
const responses = randomized.map((q) => ({ questionId: q.id, selectedOption: q.correctAnswer }));

const score = responses.filter(r => {
  const q = randomized.find(q => q.id === r.questionId);
  return q && r.selectedOption === q.correctAnswer;
}).length;

console.log('Randomized questions length:', randomized.length);
console.log('Responses length:', responses.length);
console.log('Score:', score);

// Also simulate a race where one response stored original mapping accidentally
const faultyResponses = [...responses];
// make one response use original mapping: pick first question, map originalMapping to that key
const firstQ = randomized[0];
if (firstQ.originalMapping) {
  // originalMapping: newKey -> oldKey, invert to get oldKey->newKey
  const newKey = firstQ.correctAnswer; // newKey
  const originalKey = firstQ.originalMapping[newKey];
  faultyResponses[0] = { questionId: firstQ.id, selectedOption: originalKey };
}
const faultyScore = faultyResponses.filter(r => {
  const q = randomized.find(q => q.id === r.questionId);
  return q && r.selectedOption === q.correctAnswer;
}).length;
console.log('Faulty score (if selected original key for first):', faultyScore);
