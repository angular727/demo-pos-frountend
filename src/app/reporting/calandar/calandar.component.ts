import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { SaleService } from 'src/app/services/SaleService/sale.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-calandar',
  templateUrl: './calandar.component.html',
  styleUrls: ['./calandar.component.scss']
})
export class CalandarComponent implements OnInit {
  calendar: any[] = [];
  currentDateTime: any;
  currentYear: number;
  currentMonth: number;
  searchQueryObj = {};
  loaderRows = [1, 2, 3, 4, 5, 6, 7]
  loaderCells = [1, 2, 3, 4, 5, 6, 7]
  // apiEPoint = apiType.sale;
  invoiceHistory: any = [];
  monthNames: string[] = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  constructor(private saleService: SaleService, private pupupService: PopupService, private service: GenericService) {
    const today = moment();
    this.currentYear = today.year();
    this.currentMonth = today.month();
  }

  ngOnInit(): void {
    this.currentDateTime = new Date();
    this.generateCalendar(this.currentYear, this.currentMonth);
  }

  generateCalendar(year: number, month: number): void {
    const startOfMonth = moment([year, month]);
    const endOfMonth = startOfMonth.clone().endOf('month');
    const startCalendar = startOfMonth.clone().startOf('week');
    const endCalendar = endOfMonth.clone().endOf('week');

    this.saleService.getAllWithQuery(apiType.sale, { startDate: startCalendar.format('YYYY-MM-DD'), endDate: endCalendar.format('YYYY-MM-DD') }).subscribe(salesData => {
      const processedSalesData = this.processSalesData(salesData);
      this.saleService.getAllWithQuery(apiType.transaction, { startDate: startCalendar.format('YYYY-MM-DD'), endDate: endCalendar.format('YYYY-MM-DD') }).subscribe(transitionsData => {
        const processedTransitionsData = this.transitionData(transitionsData);

        this.saleService.getAllWithQuery(apiType.task, { startDate: startCalendar.format('YYYY-MM-DD'), endDate: endCalendar.format('YYYY-MM-DD') }).subscribe(taskData => {
          const processedTaskData = this.taskData(taskData);

          this.populateCalendar(startCalendar, endCalendar, processedSalesData, processedTransitionsData, processedTaskData);
        });
      });
    });
  }

  taskData(data: any): { [key: string]: number } {
    const taskData: { [key: string]: number } = {};
    data.forEach(task => {
      const date = moment(task._id).format('YYYY-MM-DD');
      taskData[date] = task.count;

    });
    return taskData;
  }

  transitionData(data: any): { [key: string]: number } {
    const transitionData: { [key: string]: number } = {};
    data.forEach(transition => {
      const date = moment(transition._id).format('YYYY-MM-DD');
      transitionData[date] = transition.count;
    });
    return transitionData;
  }

  processSalesData(data: any): { [key: string]: number } {
    const salesData: { [key: string]: number } = {};
    data.forEach(sale => {
      const date = moment(sale._id).format('YYYY-MM-DD');
      salesData[date] = sale.count;
    });
    return salesData;
  }

  populateCalendar(start: moment.Moment, end: moment.Moment, salesData: { [key: string]: number }, transitionData: { [key: string]: number }, taskData: { [key: string]: number }): void {
    const days = [];
    let currentDay = start.clone();

    while (currentDay.isBefore(end, 'day') || currentDay.isSame(end, 'day')) {
      days.push({
        date: currentDay.date(),
        sales: salesData[currentDay.format('YYYY-MM-DD')],
        transaction: transitionData[currentDay.format('YYYY-MM-DD')],
        tasks: taskData[currentDay.format('YYYY-MM-DD')],
        fullDate: currentDay.clone()
      });
      currentDay.add(1, 'day');
    }

    this.calendar = [];
    while (days.length) {
      this.calendar.push(days.splice(0, 7));
      console.log('this.calendar', this.calendar)
    }
  }

  changeMonth(offset: number): void {
    this.currentMonth += offset;
    if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    }
    this.generateCalendar(this.currentYear, this.currentMonth);
  }

  isCurrentDay(day: any): boolean {
    const today = moment();
    return day.fullDate.isSame(today, 'day');
  }

  isCurrentMonth(day: any): boolean {
    return day.fullDate.month() === this.currentMonth;
  }

  formatDateToYMD(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  saleClick(day: any): void {
    const startDate = this.formatDateToYMD(day.fullDate._d);
    const nextDay = new Date(day.fullDate._d);
    nextDay.setDate(nextDay.getDate() + 1);
    const endDate = this.formatDateToYMD(nextDay);

    this.searchQueryObj['startDate'] = startDate;
    this.searchQueryObj['endDate'] = startDate;

    this.getSale();
  }

  getSale(): void {
    this.invoiceHistory = [];
    this.service.getPaginatedWithQuery(apiType.sale, 700, 1, this.searchQueryObj)
      .subscribe(result => {
        if (result) {
          console.log('result ', result)
          this.invoiceHistory = result.data;
          console.log('this.invoiceHistory', this.invoiceHistory)
          // this.pupupService.openModal({ viewSale: true }, this.invoiceHistory);

          const options = { TriggerName: TriggerNames.viewSale, message: 'View Sale', data: this.invoiceHistory }
          this.pupupService.openModal(options.TriggerName, options)
            .subscribe({
              next: (res) => {
                console.log("res is", res)
              }
            })

        }
      });
  }
  // ....................Task View.............
  tasks = []
  taskClick(day: any) {
    const startDate = this.formatDateToYMD(day.fullDate._d);
    const nextDay = new Date(day.fullDate._d);
    nextDay.setDate(nextDay.getDate() + 1);
    const endDate = this.formatDateToYMD(nextDay);

    this.searchQueryObj['startDate'] = startDate;
    this.searchQueryObj['endDate'] = startDate;
    console.log('start', this.searchQueryObj['startDate'])
    console.log('end', this.searchQueryObj['endDate'])

    this.getTask();
  }
  getTask(): void {
    this.tasks = [];
    this.service.getPaginatedWithQuery(apiType.task, 700, 1, this.searchQueryObj)
      .subscribe(result => {
        if (result) {
          this.tasks = result.data;
          const options = { TriggerName: TriggerNames.taskview, message: 'View Sale', data: this.tasks }
          this.pupupService.openModal(options.TriggerName, options)
            .subscribe({
              next: (res) => {
                console.log("res is", res)
              }
            })
        }
      });
  }

  // ..........................transaction.........................

  transaction = []
  transionClick(day: any) {
    const startDate = this.formatDateToYMD(day.fullDate._d);
    const nextDay = new Date(day.fullDate._d);
    nextDay.setDate(nextDay.getDate() + 1);
    const endDate = this.formatDateToYMD(nextDay);

    this.searchQueryObj['startDate'] = startDate;
    this.searchQueryObj['endDate'] = startDate;
    this.getTransion();
  }
  getTransion(): void {
    this.transaction = []
    this.service.getPaginatedWithQuery(apiType.transaction, 700, 1, this.searchQueryObj)
      .subscribe(result => {
        if (result) {

          this.transaction = result.data;
          const options = { TriggerName: TriggerNames.transactionsview, message: 'View Sale', data: this.transaction }
          this.pupupService.openModal(options.TriggerName, options)
            .subscribe({
              next: (res) => {
                console.log("res is", res)
              }
            })

        }
      });
  }





}

