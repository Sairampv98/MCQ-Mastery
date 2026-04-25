import fs from 'fs/promises';

async function main(){
  const raw = await fs.readFile('samples/new-format-3.txt','utf8');
  const normalized = raw.replace(/\r\n/g,'\n').replace(/```\w*\n|```/g,'').trim();
  const cleaned = normalized.replace(/=QUESTION GENERATION START=/i,'').replace(/=QUESTION GENERATION COMPLETE=/i,'');
  const questionSplitRegex = /\*\*Question\s+(\d+)\.?\*\*/gi;
  const questionBlocks = cleaned.split(questionSplitRegex).slice(1);
  const ids = [] as number[];
  for (let i=0;i<questionBlocks.length;i+=2){
    ids.push(parseInt(questionBlocks[i],10));
  }
  console.log('total ids', ids.length);
  // print first 60 ids
  console.log(ids.slice(0,120).join(', '));
  const unique = [...new Set(ids)];
  console.log('unique count', unique.length);
  console.log('unique ids', unique.join(', '));
}
main();
