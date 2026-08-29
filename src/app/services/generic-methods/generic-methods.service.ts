import { Injectable } from '@angular/core';
import { NccExcelHeadingsObj, NccResolveHeadingsObj } from 'src/app/ncc/ncc-const/ncc-headings';
import { SettingService } from '../settings/setting.service';
// import { ExcelHeadingsObj, ResolveHeadingsObj } from 'CM-shared-library';
import { BehaviorSubject, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class GenericMethodsService {
  private cache: Map<string, any> = new Map<string, any>();

  excelHeadings
  excelHeadingsValue
  resolveHeadings
  resolveHeadingsValue

  nccExcelHeadings = Object.keys(NccExcelHeadingsObj);
  nccExcelHeadingsValue = Object.values(NccExcelHeadingsObj);
  nccResolveHeadings = Object.keys(NccResolveHeadingsObj);
  nccResolveHeadingsValue = Object.values(NccResolveHeadingsObj);
  private dataSubject: BehaviorSubject<any> = new BehaviorSubject<any>('initial value');
  public data$: Observable<any> = this.dataSubject.asObservable();
  constructor( private settingService:SettingService){
    this.settingService.data$.subscribe(({ styles, complaintHeadings }) => {
      this.excelHeadings = []
    this.excelHeadingsValue =[]
    this.resolveHeadings =[]
    this.resolveHeadingsValue = [];



      const hasTrueValue = Object.values(complaintHeadings).some(val => val === true);
    //   if(hasTrueValue){
    //     for(let key in ExcelHeadingsObj){
    //       if(complaintHeadings[ExcelHeadingsObj[key]]){
           
    //         this.excelHeadings.push(key)
    //         this.excelHeadingsValue.push(ExcelHeadingsObj[key])
    //       } 
    //   }
    
    //   for(let key in ResolveHeadingsObj){
    //     if(complaintHeadings[ResolveHeadingsObj[key]]){
    //       this.resolveHeadings.push(key)
    //       this.resolveHeadingsValue.push(ResolveHeadingsObj[key])
    //     }
    //   }
    // }else{
    //   this.excelHeadings = Object.keys(ExcelHeadingsObj);
    //   this.excelHeadingsValue = Object.values(ExcelHeadingsObj);
    //   this.resolveHeadings = Object.keys(ResolveHeadingsObj);
    //   this.resolveHeadingsValue = Object.values(ResolveHeadingsObj);
    // }
    });
   }
   updateData(newData: any): void {
    this.dataSubject.next(newData);
  }
}
