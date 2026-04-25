import fs from 'fs/promises';

async function main(){
  const raw = await fs.readFile('samples/new-format-3.txt','utf8');
  const normalized = raw.replace(/\r\n/g,'\n').replace(/```\w*\n|```/g,'').trim();
  const cleaned = normalized.replace(/=QUESTION GENERATION START=/i,'').replace(/=QUESTION GENERATION COMPLETE=/i,'');
  const answerKeyHeaderRegex = /(^|\n)[\s#=*\-]*answer key\b[\s\S]*?(\n|$)/i;
  const match = cleaned.match(answerKeyHeaderRegex);
  console.log('match', !!match);
  if (match){
    console.log('match[0] length', match[0].length);
    const idx = cleaned.indexOf(match[0]);
    console.log('index', idx);
    console.log('preview around match:', cleaned.slice(Math.max(0,idx-100), idx+200));
  }
}
main();
