/** The Mac App Store edition runs sandboxed, where an outside helper cannot share a project's folder,
 * and gets its updates from the store. The shell names the edition before any page script runs. */
export const isStoreEdition=()=>typeof window!=='undefined'&&window.desktop?.edition==='store';
export const websiteOnlyCommands:ReadonlySet<string>=new Set(['mcp','roadmap']);
/** Commands this edition offers. Menus, Actions, shortcuts and toolbars all read the filtered list. */
export function editionCommands<T extends readonly (readonly [string,...string[]])[]>(all:T,store=isStoreEdition()):readonly T[number][]{return store?all.filter(c=>!websiteOnlyCommands.has(c[0])):all;}
