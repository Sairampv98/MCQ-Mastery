import { Question } from '../types';

export function parseMCQText(text: string): Question[] {
  const questions: Question[] = [];
  // Normalize and sanitize input
  const normalized = text.replace(/\r\n/g, '\n').replace(/```\w*\n|```/g, '').trim();

  // Remove any explicit generation markers so they don't interfere
  const cleaned = normalized.replace(/=QUESTION GENERATION START=/i, '').replace(/=QUESTION GENERATION COMPLETE=/i, '');

  // Split the text into Questions and Answer Key sections.
  // Be tolerant to various header formats, e.g.:
  //   =ANSWER KEY & EXPLANATIONS=
  //   # ANSWER KEY & EXPLANATIONS
  //   # =ANSWER KEY & EXPLANATIONS=
  // Find the first occurrence of a line that includes 'answer key' and split there.
  const answerKeyHeaderRegex = /(^|\n)[\s#=*\-]*answer key\b[\s\S]*?(\n|$)/i;
  const headerMatch = cleaned.match(answerKeyHeaderRegex);
  let questionsPart = cleaned;
  let answerKeyPart = '';
  if (headerMatch && headerMatch.index !== undefined) {
    const idx = headerMatch.index;
    // Split at start of the header line
    const splitIndex = idx;
    questionsPart = cleaned.slice(0, splitIndex).trim();
    answerKeyPart = cleaned.slice(splitIndex).trim();
  } else {
    // Fallback to previous exact separator if present
    const parts = cleaned.split(/=ANSWER KEY & EXPLANATIONS=/i);
    questionsPart = parts[0] || '';
    answerKeyPart = parts[1] || '';
  }

  // If we couldn't find a separate answer-key section, continue — we'll
  // attempt to extract answers inline later. Don't fail immediately.
  if (!questionsPart) {
    throw new Error('Invalid format: No question content found.');
  }

  // Helper to parse options from a question block using a line-based approach (supports multi-line option text)
  function parseOptionsFromBlock(block: string): { [key: string]: string } {
    const lines = block.split('\n');
    const options: { [key: string]: string } = {};
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const m = line.match(/^\s*([A-D])\.\s*(.*)$/i);
      if (m) {
        const label = m[1].toUpperCase();
        let textLines = [m[2].trim()];
        i++;
        while (i < lines.length && !lines[i].match(/^\s*[A-D]\.\s*/i)) {
          textLines.push(lines[i]);
          i++;
        }
        options[label] = textLines.join('\n').trim();
      } else {
        i++;
      }
    }
    return options;
  }

  // Scan the entire cleaned document for '**Question N**' blocks and build
  // a map of question data. This approach lets us handle mixed formats where
  // questions and answers may be interleaved or provided in a separate answer
  // key section.
  const questionSplitRegex = /\*\*Question\s+(\d+)\.?\*\*/gi;
  const allBlocks = cleaned.split(questionSplitRegex).slice(1);

  interface QBuilder {
    id: number;
    text?: string;
    options?: { [k: string]: string };
    correctAnswer?: string;
    tag?: string;
    difficulty?: string;
    explanation?: string;
  }

  const qMap = new Map<number, QBuilder>();

  for (let i = 0; i < allBlocks.length; i += 2) {
    const id = parseInt(allBlocks[i], 10);
    const content = allBlocks[i + 1] || '';

    const existing = qMap.get(id) || { id } as QBuilder;

    // Heuristic: if the block contains option lines (A., B., etc.) treat it
    // as the question block. If it contains 'Correct Answer:' treat it as
    // an answer/explanation block.
    const hasOptions = /\n\s*[A-D]\.\s+/i.test(content);
    const hasCorrect = /Correct Answer:/i.test(content);

    if (hasOptions && !existing.text) {
      const firstOptionLineIndex = content.search(/\n\s*[A-D]\.\s+/i);
      let questionText = content.trim();
      let optionsBlock = '';
      if (firstOptionLineIndex !== -1) {
        questionText = content.slice(0, firstOptionLineIndex).trim();
        optionsBlock = content.slice(firstOptionLineIndex).trim();
      }
      existing.text = questionText;
      existing.options = parseOptionsFromBlock(optionsBlock);
    }

    if (hasCorrect) {
      const clean = content.replace(/\*\*/g, '').trim();
      const correctMatch = clean.match(/Correct Answer:\s*([A-D])/i);
      const tagMatch = clean.match(/Question Tag:\s*([\s\S]+?)(?=\n\s*Difficulty:|\n\s*Brief Explanation:|$)/i);
      const diffMatch = clean.match(/Difficulty:\s*([\s\S]+?)(?=\n\s*Brief Explanation:|$)/i);
      const explMatch = clean.match(/Brief Explanation:\s*([\s\S]+?)(?=\n\s*\*\*Question|$)/i);

      if (correctMatch) existing.correctAnswer = correctMatch[1].toUpperCase();
      if (tagMatch) existing.tag = tagMatch[1].trim();
      if (diffMatch) existing.difficulty = diffMatch[1].trim();
      if (explMatch) existing.explanation = explMatch[1].trim();
    }

    qMap.set(id, existing);
  }

  // Convert qMap entries into the questions array, preserving order by id
  const sortedIds = Array.from(qMap.keys()).sort((a, b) => a - b);
  for (const id of sortedIds) {
    const qb = qMap.get(id)!;
    questions.push({
      id: qb.id,
      text: qb.text || '',
      options: qb.options || {},
      correctAnswer: qb.correctAnswer || '',
      tag: qb.tag,
      difficulty: qb.difficulty,
      explanation: qb.explanation,
    });
  }

  // Parse Answer Key: support variations like '**Question 1**' and optional bold markers
  const answerSplitRegex = /\*\*(?:Question\s+|Q)(\d+)\.?\s*\*\*/gi;
  if (answerKeyPart && answerKeyPart.trim()) {
    const answerBlocks = answerKeyPart.split(answerSplitRegex).slice(1);

    for (let i = 0; i < answerBlocks.length; i += 2) {
      const id = parseInt(answerBlocks[i], 10);
      let content = answerBlocks[i + 1] || '';

      // Remove bold markers to make field extraction simpler
      const clean = content.replace(/\*\*/g, '').trim();

      const correctMatch = clean.match(/Correct(?: Answer:|:)\s*([A-D])/i);
      const tagMatch = clean.match(/(?:Question\s+)?Tag:\s*([^|\n]+)/i);
      const diffMatch = clean.match(/Difficulty:\s*([^\n]+)/i);
      
      let explanation = '';
      const explMatch = clean.match(/Brief Explanation:\s*([\s\S]+?)(?=\n\s*(?:Question|Q)|$)/i);
      if (explMatch) {
        explanation = explMatch[1];
      } else {
        const newlineIndex = clean.indexOf('\n');
        if (newlineIndex !== -1) {
          explanation = clean.slice(newlineIndex);
        }
      }
      explanation = explanation.replace(/^[\s\-]+|[\s\-]+$/g, '').trim();

      const question = questions.find(q => q.id === id);
      if (question) {
        if (correctMatch) question.correctAnswer = correctMatch[1].toUpperCase();
        if (tagMatch) question.tag = tagMatch[1].trim();
        if (diffMatch) question.difficulty = diffMatch[1].trim();
        if (explanation) question.explanation = explanation;
      }
    }
  } else {
    console.log("DEBUG: Entering ELSE inline answer fallback");
    // No separate answer-key section found — scan the whole document for inline
    // answer entries like '**Question 1** ... Correct Answer: A' or '**Q1** Correct: **A**'
    const inlineAnswerRegex = /\*\*(?:Question\s+|Q)(\d+)\.?\*\*\s*(?:Correct Answer:|Correct:)\s*\*{0,2}([A-D])\*{0,2}([\s\S]*?)(?=\*\*(?:Question\s+|Q)\d+|$)/gim;
    let m;
    let matchCount = 0;
    while ((m = inlineAnswerRegex.exec(cleaned)) !== null) {
      matchCount++;
      const id = parseInt(m[1], 10);
      const correct = m[2].toUpperCase();
      const rest = m[3] || '';
      console.log(`DEBUG: matched inline answer id=${id} correct=${correct}`);

      const tagMatch = rest.match(/(?:Question\s+)?Tag:\s*([^|\n]+)/i);
      const diffMatch = rest.match(/Difficulty:\s*([^\n]+)/i);

      let explanation = '';
      const explMatch = rest.match(/Brief Explanation:\s*([\s\S]+?)(?=\n\s*\*\*(?:Question|Q)|$)/i);
      if (explMatch) {
        explanation = explMatch[1];
      } else {
        const newlineIndex = rest.indexOf('\n');
        if (newlineIndex !== -1) {
          explanation = rest.slice(newlineIndex);
        }
      }
      explanation = explanation.replace(/^[\s\-]+|[\s\-]+$/g, '').trim();

      const question = questions.find(q => q.id === id);
      if (question) {
        question.correctAnswer = correct;
        if (tagMatch) question.tag = tagMatch[1].trim();
        if (diffMatch) question.difficulty = diffMatch[1].trim();
        if (explanation) question.explanation = explanation;
      }
    }
  }

  return questions.filter(q => q.correctAnswer !== '');
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  // Seed-like randomization using system time
  const seed = Date.now();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor((Math.random() * seed) % (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function randomizeOptions(question: Question): Question {
  const optionKeys = Object.keys(question.options);
  const shuffledKeys = shuffleArray(optionKeys);
  
  const newOptions: { [key: string]: string } = {};
  const originalMapping: { [randomKey: string]: string } = {};
  let newCorrectAnswer = '';
  
  shuffledKeys.forEach((oldKey, index) => {
    const newKey = String.fromCharCode(65 + index); // A, B, C, D...
    newOptions[newKey] = question.options[oldKey];
    originalMapping[newKey] = oldKey;
    if (oldKey === question.correctAnswer) {
      newCorrectAnswer = newKey;
    }
  });

  return {
    ...question,
    options: newOptions,
    correctAnswer: newCorrectAnswer,
    originalMapping
  };
}
