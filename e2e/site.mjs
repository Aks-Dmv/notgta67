import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,existsSync,mkdtempSync,renameSync} from 'node:fs';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';

const git=(...args)=>execFileSync('git',args,{maxBuffer:8000000});
const sha=git('rev-parse','HEAD').toString().trim();
const cells='bay blooms boat captain cat coral decks dj dune east flowers garden grass hammock lantern lights palm pig pipe reef rocks sandbar shell shore shrub solar speaker stones sunset tuft turbine water west';
const files=[
  'CNAME','art/cells/santa.svg',
  ...'index garden play studio strides'.split(' ').map(n=>n+'.html'),
  'bay.css','garden.css',
  ...'bay camera captain gait garden layout path scene strides studio terrain walk'.split(' ').map(n=>n+'.js'),
  ...cells.split(' ').map(n=>'art/cells/'+n+'.png')
];
const verify=process.argv.includes('--verify');
const root='https://www.notgta67.com/';
const out=verify?'':mkdtempSync('dist-stage-');
const hashes={};
for(const file of files){
  const data=git('show',sha+':'+file);
  hashes[file]=createHash('sha256').update(data).digest('hex');
  if(!verify){
    mkdirSync(dirname(out+'/'+file),{recursive:true});
    writeFileSync(out+'/'+file,data);
  }
}
const version=Buffer.from(JSON.stringify({sha,hashes})+'\n');
if(verify){
  async function check(path,expected){
    const response=await fetch(root+path+'?verify='+sha,{redirect:'error'});
    if(!response.ok||!Buffer.from(await response.arrayBuffer()).equals(expected))
      throw Error('Unexpected production bytes for '+path);
  }
  await check('release.json',version);
  for(const file of files){
    if(file!=='CNAME')await check(file==='index.html'?'':file,git('show',sha+':'+file));
  }
}else{
  writeFileSync(out+'/release.json',version);
  if(existsSync("dist"))renameSync("dist",out+"-previous");
  renameSync(out,'dist');
}
console.log(sha,files.length,'allowlisted files');
