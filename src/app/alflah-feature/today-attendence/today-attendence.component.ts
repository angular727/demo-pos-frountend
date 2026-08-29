import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-today-attendence',
  templateUrl: './today-attendence.component.html',
  styleUrls: ['./today-attendence.component.scss']
})
export class TodayAttendenceComponent implements OnInit {

  apiEndpointEmployees = apiType.employ + 'ees';
  employees: any[] = [];
  data: any[] = [];
  groupedData: any[] = [];
  dates: Date[] = [];
  editId:any
  attendance: any = {};
  apiEndpoint=apiType.attendance
  attendanceList: any = [];
  currentMonth: string = '';
  employeeTotals: any = {}; 
  employeeForm:any
  runingMonth:any
  today: string;
  constructor(private genericService: GenericService , private fb: FormBuilder) {}

  ngOnInit(): void {
    this.getTodayAttendance() 
    this.initializeForm();
    this.getEmployee();

    this.genericService.getAll('attendance').subscribe({
      next: (res) => {
        this.data = res;
        this.groupByEmployee();
        this.generateMonthDates();
      }
    });
     this.runingMonth = new Date().toLocaleString('default', { month: 'long' });
    const currentDate = new Date().toISOString().split('T')[0];
    this.employeeForm.patchValue({
      date: currentDate
    });
  }

  initializeForm() {
    this.employeeForm = this.fb.group({
      employId: ['', Validators.required],
      employee: ['', Validators.required],
      status: ['', Validators.required],
      advance: [''],
      date:['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required]
    });

    
  }
  errorMessage: string | null = null;
  onEmployeeSelect(event: Event) {
    const selectedName = (event.target as HTMLSelectElement).value;
    const selectedEmployee = this.employees.find(emp => emp.name === selectedName);
    if (selectedEmployee) {
      this.employeeForm.patchValue({
        employId: selectedEmployee._id,
      });
    }

    this.checkExistingAttendance();
  }

  onDateSelect() {
    this.checkExistingAttendance();
  }

  // Status "A" (Absent) select hone par Start/End Time auto 0 kar do
  // taake Total Hours bhi 0 rahe.
  onStatusChange(event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    if (status === 'A') {
      this.employeeForm.patchValue({
        startTime: '00:00',
        endTime: '00:00'
      });
    }
  }

  // Selected employee + selected date (form ke Date field se) ke liye backend
  // se check karta hai ke us din ki attendance pehle se maujood hai ya nahi.
  // Sirf informational warning ke liye hai — submit ko block nahi karta,
  // kyunke onSubmit khud already-existing record ko update kar deta hai.
  checkExistingAttendance() {
    const employId = this.employeeForm.get('employId')?.value;
    const date = this.employeeForm.get('date')?.value;

    if (!employId || !date) {
      this.errorMessage = '';
      return;
    }

    this.genericService.getAllWithQuery(this.apiEndpoint, {
      startDate: date,
      endDate: date,
      dateFilter: 'date',
      employId: employId
    }).subscribe({
      next: (res: any[]) => {
        this.errorMessage = (res && res.length > 0)
          ? 'Is din ki attendance pehle se maujood hai — submit karne par wo update ho jayegi.'
          : '';
      },
      error: (error) => {
        console.error('Error checking existing attendance:', error);
      }
    });
  }
activeEmployee: any[] = [];
  getEmployee() {
    this.genericService.getAll(this.apiEndpointEmployees).subscribe({
      next: (data) => {
        this.employees = data;
        let activeEmployee = this.employees.filter((emp) => emp.status === 'active');
        this.activeEmployee = activeEmployee;
        console.log('Employees:', this.activeEmployee);
      },
      error: (error) => {
        console.error('Error fetching employees:', error);
      }
    });
  }

  onSubmit() {
    if (!this.employeeForm.valid) {
      console.error('Form is invalid');
      return;
    }

    // Table se "Edit" button click karke aaye hain -> usi record ko update karo
    if (this.editId) {
      this.genericService.updateById(this.apiEndpoint, this.employeeForm.value, this.editId).subscribe({
        next: (data) => {
          console.log(data);
          this.editId = null;
          this.employeeForm.reset();
          this.errorMessage = '';
          this.getAttendanceByDate(this.today);
          alert('Update Successfully');
        }
      });
      return;
    }

    // Naya submit: form mein jo bhi date select ki gayi hai, usi date + employee
    // ke liye pehle backend check karo. Record mile to update, warna naya create.
    const formValue = this.employeeForm.value;
    this.genericService.getAllWithQuery(this.apiEndpoint, {
      startDate: formValue.date,
      endDate: formValue.date,
      dateFilter: 'date',
      employId: formValue.employId
    }).subscribe({
      next: (existing: any[]) => {
        if (existing && existing.length > 0) {
          this.genericService.updateById(this.apiEndpoint, formValue, existing[0]._id).subscribe({
            next: () => {
              this.employeeForm.reset();
              this.errorMessage = '';
              this.getAttendanceByDate(this.today);
              alert('Attendance updated successfully');
            },
            error: (error) => {
              console.error('Error updating data:', error);
            }
          });
        } else {
          this.genericService.create(this.apiEndpoint, formValue).subscribe({
            next: () => {
              this.employeeForm.reset();
              this.errorMessage = '';
              this.getAttendanceByDate(this.today);
              alert('Data saved successfully:');
            },
            error: (error) => {
              console.error('Error saving data:', error);
            }
          });
        }
      },
      error: (error) => {
        console.error('Error checking existing attendance:', error);
      }
    });
  }












  // ....................................................


  // Group attendance records by employee
  groupByEmployee(): void {
    const employees = {};

    this.data.forEach(record => {
      const employeeId = record.employId;
      if (!employees[employeeId]) {
        employees[employeeId] = { name: record.employee, id: employeeId, attendance: {} };
      }
      const date = new Date(record.date);
      const day = date.getDate();
      employees[employeeId].attendance[day] = record.status;  // Store attendance for each day
    });

    // Store grouped employee data
    this.groupedData = Object.values(employees);
  }

  // Generate an array of dates for the current month
  generateMonthDates(): void {
    const today = new Date();
    const month = today.getMonth();  // Get current month
    const year = today.getFullYear();  // Get current year
    const numberOfDays = new Date(year, month + 1, 0).getDate();  // Get number of days in the current month

    this.dates = [];
    for (let i = 1; i <= numberOfDays; i++) {
      this.dates.push(new Date(year, month, i));  // Add dates of the current month to the array
    }
  }

  // Get attendance status for a given employee and day
  getAttendanceStatus(employeeId: string, date: Date): string {
    const employee = this.groupedData.find(emp => emp.id === employeeId);
    const day = date.getDate();
    return employee?.attendance[day] || '...';  // Return status or 'N/A' if no record
  }


  // ..............................................


  
  getTodayAttendance() {
    const currentDate = new Date();
    console.log("Current Date: ", currentDate);
    this.today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
  
    console.log("Today's Date (Formatted): ", this.today);

    const object = {
      startDate: this.today,
      endDate: this.today,
      dateFilter: 'date'
    };

    this.genericService.getAllWithQuery(this.apiEndpoint, object).subscribe({
      next: (res) => {
        this.attendanceList = res;
        console.log('Advance Data:', this.attendanceList);
      },
      error: (error) => {
        console.error('Error fetching advance data:', error);
      }
    });
  }



  onEdit(advance) {
    this.editId = advance._id
    console.log('Advance Data:', advance);
    this.employeeForm.patchValue({
      employee: advance.employee,
      advance: advance.advance,
      date: advance.date,
      status: advance.status,
      employId: advance.employId,
      startTime: advance.startTime,
      endTime: advance.endTime
    })
  }



  calculateHours(start: string, end: string, status?: string): string {
  if (status === 'A') return '0h 0m';
  if (!start || !end) return '-';

  const [h1, m1] = start.split(':').map(Number);
  const [h2, m2] = end.split(':').map(Number);

  let totalMinutes = (h2 * 60 + m2) - (h1 * 60 + m1);

  // Agar shift raat ko khatam ho rahi ho (Next day)
  if (totalMinutes < 0) totalMinutes += 1440; 

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${minutes}m`;
}



// Is function ko change karein
getAttendanceByDate(date: string) {
  this.today = date;
  const object = { startDate: date, endDate: date, dateFilter: 'date' };

  this.genericService.getAllWithQuery(this.apiEndpoint, object).subscribe({
    next: (res) => { this.attendanceList = res; }
  });
}

// Date change hone par ye chalega
onDateChange(event: any) {
  this.getAttendanceByDate(event.target.value);
}

onDelete(id: string) {
  if (confirm('Kya aap delete karna chahte hain?')) {
    this.genericService.deleteSingle(this.apiEndpoint, id).subscribe({
      next: (res) => {
        alert('Deleted successfully');
        this.getAttendanceByDate(this.today); // List refresh karne ke liye
      },
      error: (err) => console.log(err)
    });
  }
}
}









