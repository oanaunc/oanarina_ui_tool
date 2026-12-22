import {expect,it} from 'vitest';
import {editionCommands,websiteOnlyCommands} from '../src/edition';
import {commands} from '../src/commands';
it('the store edition drops only the website commands and the website edition keeps every command',()=>{
 for(const id of websiteOnlyCommands)expect(commands.some(c=>c[0]===id)).toBe(true);
 const store=editionCommands(commands,true);
 expect(store).toHaveLength(commands.length-websiteOnlyCommands.size);
 expect(store.some(c=>websiteOnlyCommands.has(c[0]))).toBe(false);
 expect(editionCommands(commands,false)).toBe(commands);
});
