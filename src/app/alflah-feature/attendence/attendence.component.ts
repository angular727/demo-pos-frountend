import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-attendence',
  templateUrl: './attendence.component.html',
  styleUrls: ['./attendence.component.scss']
})
export class AttendenceComponent implements OnInit {

  data: any[] = [];           
  groupedData: any[] = [];     
  selectedMonth: Date = new Date();
  selectedYear: number = new Date().getFullYear(); 
  dates: Date[] = [];     
  months: Date[] = [];     

  constructor(private genericService: GenericService) {}

  ngOnInit(): void {
    // Initialize months for the selector
    for (let month = 0; month < 12; month++) {
      this.months.push(new Date(this.selectedYear, month, 1)); 
    }

    this.loadAttendance();
  }

  loadAttendance(): void {
    this.genericService.getAll('attendance').subscribe({
      next: (res: any) => {
        this.data = res;          
        this.generateMonthDates(); 
        this.groupByEmployeeAndMonth();
      },
      error: (err) => console.error("Error fetching attendance", err)
    });
  }

  generateMonthDates(): void {
    const year = this.selectedYear;
    const month = this.selectedMonth.getMonth();
    const numberOfDays = new Date(year, month + 1, 0).getDate();

    this.dates = [];
    for (let i = 1; i <= numberOfDays; i++) {
      this.dates.push(new Date(year, month, i)); 
    }
  }

  groupByEmployeeAndMonth(): void {
    // Fix: Explicitly define the type as a Record to allow dynamic keys
    const employees: Record<string, any> = {}; 

    const selectedMonth = this.selectedMonth.getMonth();
    const selectedYear = this.selectedYear;

    this.data.forEach(record => {
      const date = new Date(record.date);  
      const day = date.getDate();  
      const month = date.getMonth(); 
      const year = date.getFullYear(); 

      if (month === selectedMonth && year === selectedYear) {
        const employeeId = record.employId;

        if (!employees[employeeId]) {
          employees[employeeId] = { 
            name: record.employee, 
            id: employeeId, 
            attendance: {}, 
            hoursData: {},
            dailyAdvance: {}, 
            totalMins: 0, 
            advance: 0 
          };
        }
        
        employees[employeeId].attendance[day] = record.status;
        // employees[employeeId].hoursData[day] = this.calculateDiff(record.startTime, record.endTime);
        // employees[employeeId].totalMins += this.calculateMinutes(record.startTime, record.endTime);
        if (record.status !== 'A') {
    employees[employeeId].hoursData[day] = this.calculateDiff(record.startTime, record.endTime);
    employees[employeeId].totalMins += this.calculateMinutes(record.startTime, record.endTime);
} else {
    employees[employeeId].hoursData[day] = ''; 
}
        employees[employeeId].dailyAdvance[day] = record.advance || 0;
        employees[employeeId].advance += (+record.advance || 0);
      }
    });
    
    this.groupedData = Object.values(employees);
  }

  getAttendanceStatus(employeeId: string, date: Date): string {
    const employee = this.groupedData.find(emp => emp.id === employeeId);
    const day = date.getDate();
    return employee?.attendance?.[day] || '---';
  }

  getDayOfWeek(date: Date): string {
    return date.toLocaleString('en-us', { weekday: 'short' });
  }

  countPresent(employee: any): number {
    return Object.values(employee.attendance).filter(status => status === 'P').length;
  }

  countAbsent(employee: any): number {
    return Object.values(employee.attendance).filter(status => status === 'A').length;
  }

  countHalf(employee: any): number {
    return Object.values(employee.attendance).filter(status => status === 'H').length;
  }

  calculateTotalAdvance(employee: any): number {
    return employee.advance;
  }

  onMonthChange(monthIndex: number): void {
    this.selectedMonth = new Date(this.selectedYear, monthIndex, 1);
    this.generateMonthDates();
    this.groupByEmployeeAndMonth();
  }

  onYearChange(year: number): void {
    this.selectedYear = year;
    this.selectedMonth = new Date(year, this.selectedMonth.getMonth(), 1);
    this.generateMonthDates();
    this.groupByEmployeeAndMonth();
  }

  getMonthName(monthIndex: number): string {
    const date = new Date(this.selectedYear, monthIndex, 1);
    return date.toLocaleString('default', { month: 'long' });
  }

  calculateDiff(start: string, end: string): string {
    if (!start || !end) return '';
    const [h1, m1] = start.split(':').map(Number);
    const [h2, m2] = end.split(':').map(Number);
    let mins = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (mins < 0) mins += 1440; 
    return mins > 0 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : '';
  }



calculateMinutes(start: string, end: string): number {
  if (!start || !end) return 0;
  const [h1, m1] = start.split(':').map(Number);
  const [h2, m2] = end.split(':').map(Number);
  let mins = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (mins < 0) mins += 1440;
  return mins;
}

formatTotalHours(totalMins: number): string {
  return `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`;
}

formatMins(mins: number): string {
  return mins > 0 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : '';
}
}