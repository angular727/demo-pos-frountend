import { Component, Input, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';

@Component({
  selector: 'app-expense-details',
  templateUrl: './expense-details.component.html',
  styleUrls: ['./expense-details.component.scss']
})
export class ExpenseDetailsComponent implements OnInit {
  @Input() data!: any;
  expense: any;
  constructor(private genericService: GenericService) { }

  ngOnInit(): void {

    this.genericService.getSingle(apiType.expense, this.data.entityId)
    .subscribe((data: any) => {
      this.expense = data;
      console.log("expense ",this.expense)
    })

  }

}
