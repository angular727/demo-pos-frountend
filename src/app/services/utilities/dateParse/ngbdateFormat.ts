// In your component
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

export const transformDateToNgbStruct = (dateObj: any): NgbDateStruct => {
  if (!dateObj) return null;
  
  // If the input is already in the correct format
  if (dateObj.day && dateObj.month && dateObj.year) {
    return {
      day: dateObj.day,
      month: dateObj.month,
      year: dateObj.year
    };
  }
  
  // If the input is a Date object or string
  const date = new Date(dateObj);
  if (date instanceof Date && !isNaN(date.getTime())) {
    return {
      day: date.getDate(),
      month: date.getMonth() + 1, // NgbDatepicker months are 1-12
      year: date.getFullYear()
    };
  }
  
  return null;
}