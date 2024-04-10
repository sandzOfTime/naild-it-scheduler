import moment from "moment";
import { format, getTime, formatDistanceToNow } from 'date-fns';

export const calculateEndTime = (duration: string, time: Date):Date => {
    let amount = Number(duration.split(" ")[0]);
    
    return duration.split(" ")[1] === 'min' ? moment(time).add(amount, 'm').toDate() : moment(time).add(amount, 'h').toDate();
}

export function fDate(date: string | number | Date, newFormat: string) {
    const fm = newFormat || 'dd MMM yyyy';
  
    return date ? format(new Date(date), fm) : '';
  }
  
  export function fDateTime(date: string | number | Date, newFormat: string) {
    const fm = newFormat || 'dd MMM yyyy p';
  
    return date ? format(new Date(date), fm) : '';
  }
  
  export function fTimestamp(date: string | number | Date) {
    return date ? getTime(new Date(date)) : '';
  }
  
  export function fToNow(date: string | number | Date) {
    return date
      ? formatDistanceToNow(new Date(date), {
          addSuffix: true,
        })
      : '';
  }