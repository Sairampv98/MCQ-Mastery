import fs from 'fs/promises';

async function main(){
  const raw = await fs.readFile('samples/new-format-3.txt','utf8');
  const normalized = raw.replace(/\r\n/g,'\n').replace(/```\w*\n|```/g,'').trim();
  const cleaned = normalized.replace(/=QUESTION GENERATION START=/i,'').replace(/=QUESTION GENERATION COMPLETE=/i,'');

  const questionSplitRegex = /\*\*Question\s+(\d+)\.?\*\*/gi;
  const questionBlocks = cleaned.split(questionSplitRegex).slice(1);
  console.log('questionBlocks length', questionBlocks.length);
  for(let i=0;i<Math.min(20,questionBlocks.length);i+=2){
    console.log('id',questionBlocks[i], 'preview', questionBlocks[i+1].slice(0,120).replace(/\n/g,' '));
  }
}
main();
