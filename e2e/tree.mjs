// Construct the Pages tree only from verified, tracked files and the manifest.
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const env={...process.env,GIT_INDEX_FILE:mkdtempSync(tmpdir()+'/bay-')+'/index'};
const git=(...args)=>execFileSync('git',args,{env,encoding:'utf8'}).trim();
const {sha,hashes}=JSON.parse(readFileSync('dist/release.json'));
assert.equal(sha,git('rev-parse','HEAD'));
for(const [file,hash] of Object.entries(hashes)){
  const bytes=readFileSync('dist/'+file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
  const blob=git('rev-parse',sha+':'+file);
  assert.equal(blob,git('hash-object','dist/'+file));
  git('update-index','--add','--cacheinfo','100644',blob,file);
}
git('update-index','--add','--cacheinfo','100644',git('hash-object','-w','dist/release.json'),'release.json');
console.log(git('write-tree'));
