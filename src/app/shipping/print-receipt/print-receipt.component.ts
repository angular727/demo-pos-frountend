import { Component, OnInit } from '@angular/core';
import { combineLatest, map, Observable } from 'rxjs';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-print-receipt',
  templateUrl: './print-receipt.component.html',
  styleUrls: ['./print-receipt.component.scss']
})
export class PrintReceiptComponent implements OnInit {

  options = []; // Your options array
  selectedOptions: any[] = []; // Selected options array
  numberOfRows: any = 1;
  includeDetails: boolean = false; // Checkbox value
  combinedResults$: Observable<any>;

  constructor(private genericService: GenericService, private popupService: PopupService,) { }

  ngOnInit(): void {}

  onSearch(search: any): void {
    let query: any = {};
    let searchTerm = search.term;
    
    if (searchTerm.trim() !== '') {
      query.name = searchTerm;

      const result1$ = this.genericService.getAllWithQuery(apiType.customer, query);
      const result2$ = this.genericService.getAllWithQuery(apiType.supplier, query);
    
      this.combinedResults$ = combineLatest([result1$, result2$]).pipe(
        map(([result1, result2]) => {
          return [...result1, ...result2]; // Assuming both results are arrays
        })
      );
    } else {
      this.options = []; // Clear options if search term is empty
    }
  }

  // openPrint(): void {
  //   this.selectedOptions[0].numberOfRows = this.numberOfRows;
  //   this.selectedOptions[0].includeDetails = this.includeDetails; 

  //   this.popupService.openModal({ addressPrint: true }, this.selectedOptions)
  //     .subscribe((result) => {
        
  //     })
  //   console.log("Printing ", this.selectedOptions);
  // }

    openModal(){
      this.selectedOptions[0].numberOfRows = this.numberOfRows;
      this.selectedOptions[0].includeDetails = this.includeDetails; 
      
     const options={showButton:true, buttonText:'Add Customer',triggerName: TriggerNames.showPrint , message: this.selectedOptions}
 
    
    this.popupService.openModal(options.triggerName , options)
    .subscribe({
      next:(res)=>{
        console.log("res ivvs",res)
      }
    })
  }
 

  onSelectionChange(): void {
    if (this.includeDetails && this.selectedOptions.length > 2) {
      this.selectedOptions = this.selectedOptions.slice(0, 3); 
      this.selectedOptions.pop(); 
      alert('Only 2 selections allowed when the "Without Alfalah" checkbox is checked.');

    }
  }

  onCheckboxChange(): void {
    if (this.includeDetails && this.selectedOptions.length > 2) {
      this.selectedOptions = this.selectedOptions.slice(0, 2); 
      alert('Only 2 selections allowed when the "Without Alfalah" checkbox is checked.');
    }
  }
}



