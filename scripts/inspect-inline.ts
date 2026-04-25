import fs from 'fs/promises';

async function main(){
  const raw = await fs.readFile('samples/new-format-3.txt','utf8');
  const normalized = raw.replace(/\r\n/g,'\n').replace(/```\w*\n|```/g,'').trim();
  const cleaned = normalized.replace(/=QUESTION GENERATION START=/i,'').replace(/=QUESTION GENERATION COMPLETE=/i,'');
  const inlineAnswerRegex = /\*\*Question\s+(\d+)\*{0,2}[^\n]*[\s\S]*?Correct Answer:\s*([A-D])([\s\S]*?)(?=\*\*Question\s+\d+|$)/gim;
  let m; let count=0;
  while((m = inlineAnswerRegex.exec(cleaned)) !== null){
    count++;
    console.log('match',count,'id',m[1],'ans',m[2]);
  }
  console.log('total matches',count);
}
main();
