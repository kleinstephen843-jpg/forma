// useToday(): today's date string that updates itself if the app stays open past midnight (or the phone clock/zone changes).
import { useState, useEffect } from './lib.js';
import { ymd } from './calc.js';

export function useToday() {
  const [today, setToday] = useState(ymd());
  useEffect(() => {
    const check = () => setToday(ymd());
    const t = setInterval(check, 20000);
    document.addEventListener('visibilitychange', check); window.addEventListener('focus', check);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', check); window.removeEventListener('focus', check); };
  }, []);
  return today;
}
