
import { Inject,Injectable } from '@angular/core';
import { GenericService } from './generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { PopupService } from './popup.service';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { forkJoin, Subscription, take } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class DeleteService {
    territory:string[];
    role:string;
    private subscriptions: Subscription = new Subscription();

  constructor(private genericService: GenericService, private popupService:PopupService) { }

//check if product has in stock or not. 
//if product has stock then it can't be deleted
//if product doesn't have stock then it can be deleted
  deleteProduct(id:any){
    this.genericService.checkIfExistWithQuery(apiType.stock,{productRef:id})
    .subscribe({
      next:(result:any)=>{
        if(result.exist){
            this.openModal(TriggerNames.error,"Can't delete this product as it has stock")
       
        }else if(!result.exist){
            //delete the product
       this.deleteData(apiType.product, id)
        }
      },
      error:(error)=>{
        console.log("error is",error)
      }
    })
  }
  

  ///customer should not be deleted it should be deactivate

// delete stock
//check if exist in sale
//check if exist in online order
  // deleteStock(id:any){
  //   console.log("id is inside delete customer",id)
  //   const firstMethod$ = this.genericService.checkIfExistWithQuery(apiType.sale,{stockRef:id})
  //   const secondMethod$ = this.genericService.checkIfExistWithQuery(apiType.onlineOrder,{stockRef:id})
    
  
  //   this.subscriptions.add(
  //     forkJoin([
  //       firstMethod$.pipe(take(1)),
  //       secondMethod$.pipe(take(1)),
      
  //     ]).subscribe({
  //       next: ([firstResult, secondResult]: [any, any]) => {
  //         console.log('All methods completed successfully');
  //         console.log('Results:', { firstResult, secondResult });
  //         if(firstResult?.exist || secondResult?.exist ){
  //           this.openModal(TriggerNames.error,"Can't delete this Stock as it has sale or online orde")
  //         }else{
  //           // Call the next method after all are complete
  //           this.deleteData(apiType.stock,id);
  //         }
         
  //       },
  //       error: (error) => {
  //         console.error('An error occurred:', error);
  //       }
  //     })
  //   );
  // }
  
  



    // Using forkJoin to wait for all observables to complete


    deleteData(apitype,id) {
    // Your next method call goes here
   this.genericService.deleteSingle(apitype,id)
    .subscribe({
      next:(result)=>{
        this.openModal(TriggerNames.success,"Stock deleted successfully")
      },
      error:(error)=>{
        this.openModal(TriggerNames.error,"Error in deleting Stock")
      }
   })
  
  }







openModal(triggerName: string, message: string) {

    this.popupService.openModal(triggerName,message)
    .subscribe({
      next:(result)=>{
        console.log("result is",result)
      },
      error:(error)=>{
        console.log("error is",error)
      }
    })
}
}


