import { NextResponse } from 'next/server';

export const revalidate = 1800;
export async function GET() {
  const key = process.env.OPEN_METEO_API_KEY;
  if (!key) return NextResponse.json({error:'Previsao por configurar'}, {status:503});
  const url = new URL('https://customer-api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({latitude:'41.4508',longitude:'-8.1726',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',timezone:'Europe/Lisbon',forecast_days:'3',apikey:key}).toString();
  try {
    const response = await fetch(url, {next:{revalidate:1800}});
    if (!response.ok) throw new Error('Weather unavailable');
    const {daily:d} = await response.json();
    if (!Array.isArray(d?.time) || d.time.length !== 3) throw new Error('Invalid forecast');
    return NextResponse.json({days:d.time.map((date:string,i:number)=>({date,code:d.weather_code[i],max:d.temperature_2m_max[i],min:d.temperature_2m_min[i],rain:d.precipitation_probability_max[i]}))});
  } catch { return NextResponse.json({error:'Previsao indisponivel'}, {status:502}); }
}
