import {useEffect,useRef,useState} from 'react';
import {APP_VERSION} from '../feature-meta';
import {parseReleaseHistory} from '../release-history';
import type {ReleaseHistory} from '../release-history';
import {isStoreEdition} from '../edition';
import './release-notes.css';
/** Store installs and updates come from the App Store, so its history starts at 1.0 and has no installer links. */
const shownReleases=(history:ReleaseHistory)=>isStoreEdition()?history.releases.filter(r=>/^[1-9]/.test(r.version)):history.releases;
export default function ReleaseNotes(){
 const [history,setHistory]=useState<ReleaseHistory|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0),root=useRef<HTMLDivElement>(null);
 const focusClose=()=>root.current?.closest('[role="dialog"]')?.querySelector<HTMLElement>('[aria-label="Close dialog"]')?.focus();
 useEffect(focusClose,[]);
 useEffect(()=>{const controller=new AbortController();setHistory(null);setError('');void(async()=>{try{const response=await fetch('./release-notes.json',{signal:controller.signal});if(!response.ok)throw Error('Release notes could not be loaded.');const raw=await response.text();if(raw.length>100_000)throw Error('The bundled release history is too large.');const value=parseReleaseHistory(JSON.parse(raw));if(!controller.signal.aborted)setHistory(value);}catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'Release notes could not be loaded.');}})();return()=>controller.abort();},[attempt]);
 return <div className="release-notes" ref={root}><p className="dialog-description">This app reports version <strong>{APP_VERSION}</strong>. {history&&<>Bundled release history · <time dateTime={history.asOf}>{history.asOf}</time>.</>}</p>{error?<div role="alert"><p>{error}</p><button className="outline-button" onClick={()=>{focusClose();setAttempt(v=>v+1);}}>Retry release notes</button></div>:!history?<p role="status">Loading release notes…</p>:shownReleases(history).map(r=><article key={r.version} aria-label={'Version '+r.version} className="release-entry"><header><div><h3>{r.version}{r.version===APP_VERSION&&<span className="release-current">This app</span>}</h3><p>{r.title}</p></div>{!isStoreEdition()&&<span className="status">{r.channel==='development'?'Development source':'Mac preview'}</span>}</header><ul>{r.notes.map(note=><li key={note}>{note}</li>)}</ul>{r.limits.length>0&&<details><summary>Scope and upgrade notes</summary><ul>{r.limits.map(note=><li key={note}>{note}</li>)}</ul></details>}{r.download&&!isStoreEdition()&&<div className="release-download"><a className="outline-button" href={r.download.url} target="_blank" rel="noopener noreferrer">Open Mac {r.version} download</a><p>{(r.download.bytes/1_000_000).toFixed(1)} MB · {r.download.notarized?'Notarized Mac preview':'Mac preview'}</p><details><summary>Verify SHA-256</summary><code>{r.download.sha256}</code></details></div>}</article>)}</div>;
}
