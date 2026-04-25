import fs from 'fs/promises';

async function main(){
  const raw = await fs.readFile('samples/new-format-3.txt','utf8');
  const normalized = raw.replace(/\r\n/g,'\n').replace(/```\w*\n|```/g,'').trim();
  const cleaned = normalized.replace(/=QUESTION GENERATION START=/i,'').replace(/=QUESTION GENERATION COMPLETE=/i,'');

  // header detection same as parser
  const answerKeyHeaderRegex = /(^|\n)[\s#=*\-]*answer key\b[\s\S]*?(\n|$)/i;
  const headerMatch = cleaned.match(answerKeyHeaderRegex);
  let questionsPart = cleaned;
  let answerKeyPart = '';
  if (headerMatch && headerMatch.index !== undefined) {
    const idx = headerMatch.index;
    const splitIndex = idx;
    questionsPart = cleaned.slice(0, splitIndex).trim();
    answerKeyPart = cleaned.slice(splitIndex).trim();
  } else {
    const parts = cleaned.split(/=ANSWER KEY & EXPLANATIONS=/i);
    questionsPart = parts[0] || '';
    answerKeyPart = parts[1] || '';
  }

  const questionSplitRegex = /\*\*Question\s+(\d+)\.?\*\*/gi;
  const questionBlocks = questionsPart.split(questionSplitRegex).slice(1);
  const questions:any[] = [];
  for (let i = 0; i < questionBlocks.length; i += 2) {
    const id = parseInt(questionBlocks[i], 10);
    const content = questionBlocks[i + 1] || '';
    const firstOptionLineIndex = content.search(/\n\s*[A-D]\.\s+/i);
    let questionText = content.trim();
    let optionsBlock = '';
    if (firstOptionLineIndex !== -1) {
      questionText = content.slice(0, firstOptionLineIndex).trim();
      optionsBlock = content.slice(firstOptionLineIndex).trim();
    }
    const options = {} as any;
    if (!questions.find(q => q.id === id)) {
      questions.push({id, text: questionText, options, correctAnswer: ''});
    }
  }
  console.log('questions built count', questions.length);
  console.log('first 10 ids', questions.slice(0,10).map(q=>q.id));

  // Now extract inline answers as parser does
  const inlineAnswerRegex = /\*\*Question\s+(\d+)\*{0,2}[^\n]*[\s\S]*?Correct Answer:\s*([A-D])([\s\S]*?)(?=\*\*Question\s+\d+|$)/gim;
  let m; let count=0;
  while ((m = inlineAnswerRegex.exec(cleaned)) !== null) {
    count++;
    const id = parseInt(m[1],10);
    const correct = m[2].toUpperCase();
    const question = questions.find(q => q.id === id);
    if (question) {
      question.correctAnswer = correct;
    }
  }
  console.log('answers matched', count);
  console.log('questions with correctAnswer:', questions.filter(q=>q.correctAnswer).length);
  console.log('ids with answers:', questions.filter(q=>q.correctAnswer).map(q=>q.id));
}

main();
