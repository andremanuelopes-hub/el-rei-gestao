'use client';
import {useEffect,useState} from 'react';
type Dia = {date:string;code:number;max:number;min:number;rain:number|null};
function simbolo(c:number){return c===0?'☀️':c<=2?'🌤️':c===3?'☁️':c<=48?'🌫️':c>=95?'⛈️':(c>=71&&c<=77)||(c>=85&&c<=86)?'❄️':'🌧️'}
export default function Tempo(){
 const [dias,setDias]=useState<Dia[]>([]); const [estado,setEstado]=useState('A carregar…');
 useEffect(()=>{let active=true; const controller=new AbortController(); async function carregar(){try{const r=await fetch('/api/tempo',{signal:controller.signal,cache:'no-store'}); if(!r.ok){if(active){setDias([]);setEstado(r.status===503?'Por configurar':'Indisponível')}return} const d=await r.json();if(active){setDias(d.days);setEstado('')}}catch{if(active){setDias([]);setEstado('Indisponível')}}} void carregar();const t=window.setInterval(carregar,1800000);return()=>{active=false;controller.abort();window.clearInterval(t)}},[]);
 return <section className="header-weather" aria-label="Previsão meteorológica de Fafe"><span className="weather-place">Fafe <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></span>{dias.length?dias.map((d,i)=><div className="weather-day" key={d.date}><span>{i===0?'Hoje':i===1?'Amanhã':new Intl.DateTimeFormat('pt-PT',{weekday:'short',timeZone:'UTC'}).format(new Date(d.date+'T12:00:00Z'))}</span><div className="weather-values"><span className="weather-icon" aria-label="Estado do tempo">{simbolo(d.code)}</span><strong>{Math.round(d.max)}°</strong><small>{Math.round(d.min)}°</small></div><small title="Probabilidade máxima de precipitação">💧 {d.rain==null?'—':d.rain+'%'}</small></div>):<small>{estado}</small>}</section>
}
