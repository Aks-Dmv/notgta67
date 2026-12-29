import {execFileSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
for(const file of readdirSync('src').filter(name=>name.endsWith('.ts'))){
  execFileSync('git',['ls-files','--error-unmatch',file.replace(/\.ts$/,'.js')]);
}
