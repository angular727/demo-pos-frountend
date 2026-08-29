import { Injectable } from '@angular/core';
import * as moment from 'moment';

export interface DateRange {
  startDate: string;
  endDate: string;
}

@Injectable({
  providedIn: 'root'
})
export class DateRangeService {
  
  getTodayRange(): DateRange {
    const today = moment();
    return {
      startDate: today.format('YYYY-MM-DD'),
      endDate: today.format('YYYY-MM-DD')
    };
  }

  getYesterdayRange(): DateRange {
    const yesterday = moment().subtract(1, 'days');
    return {
      startDate: yesterday.format('YYYY-MM-DD'),
      endDate: yesterday.format('YYYY-MM-DD')
    };
  }

  getThisWeekRange(): DateRange {
    const startOfWeek = moment().startOf('week');
    const endOfWeek = moment();  // Today as end date
    return {
      startDate: startOfWeek.format('YYYY-MM-DD'),
      endDate: endOfWeek.format('YYYY-MM-DD')
    };
  }

  // Optional: Custom date range
  getCustomDateRange(start: moment.Moment, end: moment.Moment): DateRange {
    return {
      startDate: start.format('YYYY-MM-DD'),
      endDate: end.format('YYYY-MM-DD')
    };
  }
}