import { NextResponse } from 'next/server';

export const revalidate = 1800;
type ForecastDay = {date:string; day:{condition:{code:number}; maxtemp_c:number; mintemp_c:number; daily_chance_of_rain:number}};
export async function GET() {
  const key = process.env.WEATHERAPI_KEY?.trim();
  if (!key) return NextResponse.json({error:'Previsao por configurar'}, {status:503});
  const url = new URL('https://api.weatherapi.com/v1/forecast.json');
  url.search = new URLSearchParams({key,q:'41.4508,-8.1726',days:'3',aqi:'no',alerts:'no',lang:'pt'}).toString();
  try {
    const response = await fetch(url, {next:{revalidate:1800}});
    const data = await response.json();
    if (!response.ok || data?.error) {
      const code = Number(data?.error?.code);
      return NextResponse.json({error:'Previsao indisponivel', fornecedor:'WeatherAPI', http:response.status, codigo:Number.isFinite(code)?code:null}, {status:502});
    }
    const days: ForecastDay[] = data?.forecast?.forecastday;
    if (!Array.isArray(days) || !days.length) return NextResponse.json({error:'Previsao vazia'}, {status:502});
    return NextResponse.json({days:days.slice(0,3).map(d=>({date:d.date,code:d.day.condition.code,max:d.day.maxtemp_c,min:d.day.mintemp_c,rain:d.day.daily_chance_of_rain}))});
  } catch { return NextResponse.json({error:'Falha de comunicacao ou resposta invalida do WeatherAPI'}, {status:502}); }
}
