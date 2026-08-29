import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss']
})
export class CategoryListComponent implements OnInit {
  showAddCategory =false;
  categories:any =[];
  loading:boolean = true
  constructor(private popupService: PopupService, private genericService:GenericService) { }

  ngOnInit(): void {
this.getAllCategories()
  }
  getAllCategories(){
    this.genericService.getAll(apiType.category).subscribe(
      {
        next: (data:any) => {
           this.categories = data;
           this.loading = false
        },
        error: (error:any) => {
          console.log("error",error);
        }
      })
  }


  
  // onBtnClick(action,product?){
  //   let data:any = {}
  //     if(action=='add'){
  //       data.action = 'Add Category'
  //     }else if(action=='edit'){
  //       data.action = 'Edit Category'
  //     }
  //     data.product = product;
  //     this.productPopupService.openModal({addCategory:true},data.action,data.product)
  //     .subscribe((result:any) => {
  //     if(result){
  //       // console.log("category created successfully",data);
  //       this.getAllCategories()
  //     }
  //     })
  //   }

  onEdit(action,product?){
    const options={triggerName: TriggerNames.addCategory , message: product , action:"edit"}
   this.popupService.openModal(options.triggerName , options)
   .subscribe({
     next:(res)=>{
       console.log("res is",res)
     }
   })
     }

    openModal(){
     const options={triggerName: TriggerNames.addCategory , message: "Add Category"}
    this.popupService.openModal(options.triggerName , options)
    .subscribe({
      next:(res)=>{
        console.log("res is",res)
      }
    })
  }
    onDelete(category){
   
      if(confirm("Are you sure to delete this category?")){
     this.genericService.deleteSingle(apiType.category,category._id).subscribe(
      {
        next: (data:any) => {
          this.popupService.openModal({success:true},'Category Deleted Successfully')
          // this.categories = this.categories.filter(x => x._id!== category._id);
          this.getAllCategories()
        },
        error: (error:any) => {
          console.log(error);
        }
      })
    }
    }  
    
    }

