import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveOffcanvas } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-advance-filters',
  templateUrl: './advance-filters.component.html',
  styleUrls: ['./advance-filters.component.scss']
})
export class AdvanceFiltersComponent implements OnInit {
  @Input() columns: any[];
  @Input() filters: any = {};
  
  constructor(public activeOffcanvas: NgbActiveOffcanvas) {}

  applyFilters() {
    this.activeOffcanvas.close(this.filters);
  }

  clearFilters() {
    this.filters = {};
    this.applyFilters();
  }


  ngOnInit(): void {
  }

}
