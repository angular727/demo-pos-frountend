import { Component, Input, OnInit, SimpleChanges } from '@angular/core';


import { Output, EventEmitter } from '@angular/core';

import { AuthService } from 'src/app/services/auth/auth.service';
import { Role } from '../constant/roles';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

import { PopupService } from 'src/app/services/utilities/popup.service';
import { GenericService } from 'src/app/services/utilities/generic.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  @Input() collectionType:any;
  @Input() arrayObj:any;
  @Input() key:any;
  @Input() multi:boolean=true;
  @Input() options:any=[]
  @Input() extraParams:any={};
  // @Output() searchResult = new EventEmitter<string>();
  @Output() searchQuery = new EventEmitter<string>();
  @Output() searchClick = new EventEmitter<string>();
  @Output() inputEmpty = new EventEmitter<string>();
  searchLoader:boolean = false;
  isAnyFieldEmpty:boolean=false;
  searchCRMID:any;
  searchOrderNum:any;
  value='';
  territoryQuery=''
  user:any;
  myForm!: FormGroup;
  cwsQueryObj:any={};
  searchedQueryObj:any={};
  constructor( private fb: FormBuilder,
    private authService:AuthService, private genericService: GenericService, private popupService: PopupService) { }

  ngOnInit(): void {
    console.log("this.collectionType ", this.collectionType);
    const group:any = {}
    this.myForm = this.createFormGroup();
    // this.arrayObj.forEach((field:any) => {
    //   group[field.name] = new FormControl('');;
    // });
    // this.myForm = this.fb.group(group);
    console.log("this.myForm.value ", this.myForm.value);
    this.authService.getUserDetails()
    .subscribe({
      next:(user)=>{
        this.user = user;
        // if(user.cws){
        //  this.cwsQueryObj.cws = user.cws;
        // }
      
      }
    })
    this.myForm.valueChanges.subscribe(() => {
      this.isAnyFieldEmpty = this.checkIfAnyFieldIsEmpty();
    });
  }
  createFormGroup() {
    const group: any = {};

    this.arrayObj.forEach((field: any) => {
      if(field?.value){
        group[field.name] = new FormControl(field?.value);
      }else{
        group[field.name] = new FormControl();
      }
   
    });

    return new FormGroup(group);
  }
  ngOnChanges(changes:SimpleChanges){
  
    if(this.extraParams?.cws?.length>0 ){ 
      
      this.isAnyFieldEmpty =true;
      this.searchLoader=false
     
      }else{
      if(this.myForm){
        this.isAnyFieldEmpty = this.checkIfAnyFieldIsEmpty();

      }
      }
  
  }
  onSearch(search: any, fieldName?:any): void {
    console.log('fieldName' , fieldName)

    let query:any = { };

    let searchTerm = search.term;
    
    if (searchTerm.trim() !== '') {
        query[fieldName] = searchTerm;

        // this.searchedQueryObj[fieldName] = searchTerm;
      
      this.genericService.getAllWithQuery(this.collectionType,query)
        .subscribe(
          results => {
            this.options = results;
          },
          error => {
            console.error('Error:', error);
          }
        );
    } else {
      this.options = []; // Clear options if search term is empty
    }
  }
  onSelect(selectedProduct: any,field): void {
 
    if(selectedProduct && selectedProduct[field]){
      this.searchedQueryObj[field] = selectedProduct[field];
    }else{
      delete this.searchedQueryObj[field];
    }

    this.getSerchResult()
   
 
  }

  getSerchResult(){
    let queryObj:any={}
    for (let i in this.myForm.value) {
      if (!this.myForm.value[i]) {
        delete this.myForm.value[i];
      }else{
        if (typeof this.myForm.value[i] === 'string') {
          // Trim leading and trailing spaces from strings
          this.myForm.value[i] = this.myForm.value[i].trim();
        } else if (typeof this.myForm.value[i] === 'number') {
          // Convert number to string, trim, and then convert back to number
          this.myForm.value[i] = Number(String(this.myForm.value[i]).trim());
        }
    
      }
    }
    queryObj = {...this.myForm.value};
    if(Object.keys(this.extraParams).length>0){
      queryObj={...this.myForm.value,...this.extraParams}
    }
    if(Object.keys(this.cwsQueryObj).length>0){
      queryObj.cws = this.cwsQueryObj.cws
    }
    this.searchedQueryObj ={...this.searchedQueryObj, ...queryObj } ;
    console.log(" searchedQueryObj ", this.searchedQueryObj);
    this.searchQuery.emit(this.searchedQueryObj)
   
    // this.genericService.getAllWithQuery(this.collectionType,queryObj)
    // .subscribe({
    //   next:(data:any)=>{
    //     this.searchLoader = false;
    //     if(data.length>0){
    //       this.searchResult.emit(data)
       
    //     }else{

    //     this.popupService.openModal({error:true},"Not found")
    //     }
    //   },
    //   error(err) {
    //     this.searchLoader = false;
    
    //   },
    // })
  }

  onSubmit() {
 
    this.searchClick.emit("searchClick");
    this.searchLoader = true;
    this.getSerchResult()
  }
  onInputClear(event:any){
    if(event.target.value==''){
      this.inputEmpty.emit("empty")
    }
  }

  checkIfAnyFieldIsEmpty(): boolean {
    for (let field of this.arrayObj) {
      if (this.myForm.get(field.name).value) {
        console.log("!this.myForm.get(field.name).value-- ", field.name)
        return true;
      }
    }
    return false;
  }
  ngOnDestroy() {
    // Destroy the form group and its controls
    this.destroyFormGroup();
  }
  destroyFormGroup() {
    // Reset the form group and remove all controls
    this.myForm.reset();
    Object.keys(this.myForm.controls).forEach(controlName => {
      delete this.myForm.controls[controlName];
    });
  }
}
