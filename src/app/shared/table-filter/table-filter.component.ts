import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TERRITORIES } from '../constant/territories';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Subject } from 'rxjs/internal/Subject';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-table-filter',
  templateUrl: './table-filter.component.html',
  styleUrls: ['./table-filter.component.scss']
})
export class TableFilterComponent implements OnInit {
  @Input() searchBy: any;
  @Input() preDefineValues: any=[];
  @Output() filterValueChanged = new EventEmitter<any>();
  filterValue: string = '';

  territories: any = TERRITORIES;
  excelHeadingsValue: any = [];
  selectedCWS: any = [];
  searchQuery: string = '';
  results: any[] = [];
  companies: any[] = [];
  selectedCompanies;
  companiesNames: any = [];
  private searchTerms = new Subject<any>();

  constructor(private genericService: GenericService) {}

  ngOnInit(): void {
  if(this.preDefineValues.length>0){
    this.companies = this.preDefineValues
  }
    this.companiesNames.forEach((c, i) => {
      this.companies.push({ id: i, name: c });
    });
    this.searchTerms
      .pipe(
        debounceTime(300), // Adjust the debounce time as needed
        distinctUntilChanged(),
        switchMap((term) => {
          let obj = { [this.searchBy]: term.term };
          console.log(' obj ____', obj);
          return this.genericService.getAllWithQuery(
            'complaint',
            obj
          );
        })
      )
      .subscribe((data) => (this.results = data));
  }
  filterValues = {};
  search(term: any): void {
    //this.filterValueChanged.emit(term);
    //this.searchTerms.next(term);
  }

  onCWSSelect() {
    console.log('selectedCWS ', this.selectedCWS);
  }
  onChange(value: any[]) {
    console.log('changes call ', value);
    // If you need to get all selected company names
    const selectedValues = value.map(company => company.name.trim());
    console.log('selectedValues ', selectedValues);
    this.filterValueChanged.emit(selectedValues);
  }

  addTagFn = (name) => {
    return { name: name, tag: true };
  };
  addText() {
    if (this.selectedCompanies && this.selectedCompanies.length > 0) {
      // If you want to show the last selected item
      return 'Add: ' + this.selectedCompanies[this.selectedCompanies.length - 1].name;
      // Or if you want to show all selected items
      // return 'Add: ' + this.selectedCompanies.map(company => company.name).join(', ');
    }
    return '';
  }
  // addText() {
  //   if (this.selectedCompanies) {
  //     return 'Add: ' + this.selectedCompanies;
  //   }
  //   return '';
  // }
}
