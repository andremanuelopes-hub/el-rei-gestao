import { NextResponse } from 'next/server';

export const revalidate = 1800;
type ForecastDay = {date:string; day:{condition:{code:number}; maxtemp_c:number; mintemp_c:number; daily_chance_of_rain:number}};
export async function GET() {
  const key = process.env.WEATHERAPI_KEY;
  if (!key) return NextResponse.json({error:'Previsao por configurar'}, {status:503});
  const url = new URL('https://api.weatherapi.com/v1/forecast.json');
  url.search = new URLSearchParams({key,q:'41.4508,-8.1726',days:'3',aqi:'no',alerts:'no',lang:'pt'}).toString();
  try {
    const response = await fetch(url, {next:{revalidate:1800}});
    if (!response.ok) throw new Error('Weather unavailable');
    const data = await response.json();
    const days: ForecastDay[] = data?.forecast?.forecastday;
    if (!Array.isArray(days) || days.length !== 3) throw new Error('Invalid forecast');
    return NextResponse.json({days:days.map(d=>({date:d.date,code:d.day.condition.code,max:d.day.maxtemp_c,min:d.day.mintemp_c,rain:d.day.daily_chance_of_rain}))});
  } catch { return NextResponse.json({error:'Previsao indisponivel'}, {status:502}); }
}
