import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { PerPageData } from '../constant/pagination';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from '../constant/APIEndpoints';

@Component({
  selector: 'app-dynamic-search',
  templateUrl: './dynamic-search.component.html',
  styleUrls: ['./dynamic-search.component.scss']
})
export class DynamicSearchComponent implements OnInit {

  @Input() collectionType:any;
  @Input() arrayObj:any;
  @Input() type:any;
  @Input() key:any;
  @Input() multi:boolean=true;
  @Input() extraParams:any={};
  @Output() searchResult = new EventEmitter<string>();
  @Output() inputEmpty = new EventEmitter<any>();
  @Output() onSubmitClick = new EventEmitter<any>();
  searchCRMID:any;
  searchOrderNum:any;
  complaintsFound= false
  value='';
  territoryQuery=''
  user:any;
  myForm!: FormGroup;
  isAnyFieldEmpty:boolean=false;
  constructor( private fb: FormBuilder,
     private genericService:GenericService, private popupService :PopupService) { }

  ngOnInit(): void {
    this.createForm()
    this.myForm.valueChanges.subscribe(() => {
      this.isAnyFieldEmpty = this.checkIfAnyFieldIsEmpty();
    });

  }

createForm(){

  const group:any = {};
  this.arrayObj.forEach((field:any) => {
    group[field.name] = '';
   
  
  });
  this.myForm = this.fb.group(group);

}

  getSerchResult(downloadExcel?){
    let queryObj:any={}
    for (let i in this.myForm.value) {
   
      if (this.myForm.value[i] && this.myForm.value[i].replace(/\s/g, "")) {
        queryObj[i]= this.myForm.value[i].trim();
      }

      
    }
    if(Object.keys(this.extraParams).length>0){

      const foundObject = this.arrayObj.find(obj => obj.hasOwnProperty('dateFilter'));
      if (foundObject) {
        queryObj.dateFilter = foundObject.dateFilter;
      } else {
        delete queryObj?.dateFilter 
      }
      queryObj={...queryObj,...this.extraParams}
    }
    if(downloadExcel){
      this.downloadExcel(queryObj)
    }else{

      console.log("queryObj ", queryObj)
      this.onSubmitClick.emit(queryObj)
      if(this.type =='export'){


     
      this.genericService.getPaginatedWithQuery(apiType[this.collectionType] ,queryObj,PerPageData.perPageData,1)
    .subscribe({
      next:(data:any)=>{
        
        if(data.complaints.length>0){

          this.searchResult.emit(data.complaints);
          if(data.complaints.length>4999){
            this.popupService.openModal({error:true},"Maximum 5000 records are allowed")
          
          }
          this.complaintsFound=true;

        }else{

        this.popupService.openModal({error:true},"Not found")
        }
      }
    })
  }
    } 
   
   
  }
  downloadExcel(queryObj) {
 
  }

  onSubmit() {
   
    if(Object.values(this.myForm.value).length>0){
      this.getSerchResult()
    }else{

    }
  
  }
  checkIfAnyFieldIsEmpty(): boolean {
    for (let field of this.arrayObj) {
      if (this.myForm.get(field.name).value) {
       
        return true;
      }
    }
    return false;
  }
  onInputClear(){
    this.myForm.reset();

      this.onSubmitClick.emit({})
    
  }
}
