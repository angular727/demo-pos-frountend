// column-visibility.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { PopupService } from './popup.service';


import { NotificationService } from './notification.service';
import { ClipboardService } from './clipboard.service';


import { ContextMenus } from 'src/app/shared/constant/contextMenu';
import { AuthService } from '../auth/auth.service';
import { MenuIds } from 'src/app/shared/constant/columns';
import { GenericService } from './generic.service';

import { Role } from 'src/app/shared/constant/roles';
import { ShareDataService } from './shareData.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { Router } from '@angular/router';
import { PopupDetails, TriggerNames } from 'src/app/shared/constant/popupTriggers';
import { DeleteService } from './deleteData.service';
import { InvoiceService } from './invoice-pdf.service';


@Injectable({
  providedIn: 'root'
})
export class AddEditPopupService {
  
    popupData:BehaviorSubject<any> = new BehaviorSubject<any>(null)
    popupData$ = this.popupData.asObservable();
    userRole:any
  constructor(private popupService:PopupService, private clipboardService: ClipboardService,
    private genericService:GenericService, private shareDataService: ShareDataService, private deleteService: DeleteService,
    public notificationService: NotificationService, private invoicePDf:InvoiceService,
    private authService:AuthService , private router:Router) {
     this.userRole = this.authService.getUserRole()
    }
  
  data:any
  pdf:any;
  triggerNames = TriggerNames
  contextMenu:any
  technicians:any =[]
  contextMenus=ContextMenus
getAndCallAction(menuDetail,data,selectionData?){
  if (menuDetail.triggerName === TriggerNames.urduinvoiceview) {
    console.log('Navigating to Urdu Invoice...', data._id);
    this.router.navigate([`sale/urdu-invoice-view/${data._id}`]);
    return; // Return lazmi hai taake niche wala code na chale
  }
  if(menuDetail.label == 'Delete'){
    this.deleteData(menuDetail,data)
  }else
  if(menuDetail.menu ==  MenuIds.cashFlow && menuDetail.label == 'Detail'){
    this.cashFlowDetail(data)
  }else
  if(menuDetail.menu ==  MenuIds.onlineOrder && menuDetail.label == 'Edit'){
  
    this.router.navigate([`sale/online-order/${data._id}`])
 
   }else if(menuDetail.menu ==  MenuIds.purchaseList && menuDetail.label == 'Edit'){
    this.router.navigate([`purchase/new-purchase/${data._id}`])
 
   }else if(menuDetail.menu ==  MenuIds.saleList && menuDetail.label == 'Edit'){
    this.router.navigate([`sale/new-sale/${data.orderNo}`])
 
   }else if((menuDetail.menu ==  MenuIds.saleList || menuDetail.menu ==  MenuIds.purchaseList) && menuDetail.label == 'View Invoice'){
    this.openInvoice(data,menuDetail.menu)
   }else if(menuDetail.menu ==  MenuIds.productProfit && menuDetail.label == 'Detail'){
    this.router.navigate([`reporting/productProfitDetail/${data._id}`])
   } else if(menuDetail.menu == MenuIds.inventory && menuDetail.label == "Send Automatically" && selectionData?.size>0) {
     
    const complaints =  Array.from(selectionData).map((row:any) => row);
    
   this.sendAutomatically(complaints)
  }else if(selectionData?.size>0 ){
    
    const complaints =  Array.from(selectionData).map((row:any) => row);
    this.openPopup(menuDetail.triggerName, complaints,{menuId:menuDetail.menu })
 
  }else {
    this.openPopup(menuDetail.triggerName,data,{menuId:menuDetail.menu })
  }
  
  
}
contextMenuProcess(menuId){
  if(this.contextMenus[menuId] && this.contextMenus[menuId]?.length>0){
    const menuArr = []

for(let i of this.contextMenus[menuId]){
  if(i.access.indexOf(this.userRole)!==-1){
    menuArr.push(i)
  }
}
  return menuArr
  
  }
  

}
cashFlowDetail(data){
  if(data && data?.entityType  ){
    if(data.entityType == 'Customer' && (data.reason == 'invoice' || data.reason == 'saleReturn' || data.reason == 'editInvoice' 
      || data.reason == 'invoiceTransaction'
    )){
      data._id = data.reasonId
     this.openInvoice(data, MenuIds.saleList)
     
    }else if(data.entityType == 'Supplier' && data.reason == 'purchaseInvoice'){
      data._id = data.reasonId
     this.openInvoice(data, MenuIds.purchaseList)
     
    }else if(data.entityType == 'Expense' && data.reason){
      this.openPopup(TriggerNames.expenseDetail, data,{menuId:MenuIds.cashFlow })
      .subscribe((result) => {
        
      })
    }
    
  }
}
/* extra details use for
extraDetails:{
  data,
  config,
  ...
}
  */
openPopup(trigger, message, extraDetails={}){
 this.popupService.openModal(trigger , message,extraDetails)
    .subscribe((result) => {
      if(result){
        this.shareDataService.updateStatus(result);
      }
    })
    return this.popupData$
}
returnToRecent(complaint){
  this.genericService.updateById(apiType.product,{status:"upload",returnByVendor:true, technician:[]},complaint._id)
  .subscribe({
    next:(result)=>{
      this.shareDataService.updateStatus(result);
    },
    error:(error)=>{
    }
  })
}

  // copyRow(row: any, visibleColumn): void {
  //   const filterObj:any = {};
  //     for(let obj of visibleColumn){
  //       if(row[obj.field]){
  //         filterObj[obj.header] = row[obj.field]
          
  //       }
  //     }
   
  //   console.log("filterarr ", filterObj)
  //   const formattedRow = Object.entries(filterObj)
  //     .map(([key, value]) => `${key}: ${value}`)
  //     .join('\n');

  //   this.clipboardService.copyToClipboard(formattedRow);
  // }

  sendAutomatically(selectedComplaints){
      this.genericService.getAllWithQuery(apiType.users,{active:true,role:Role.user})
      .subscribe({
        next:(technicians)=>{
          let matchedArray=[];
          let unMatched = []
        
          for(let complaint of selectedComplaints){
            
            let obj={
              technician:null,
              complaintId:complaint._id,
             recent:true,
              status:"upload",
           
            }
           let matchtechIds=[];
            for(let tech of technicians){
             for(let distributer of tech?.distributors){
              if(complaint.distributor==distributer.name){
                matchtechIds.push(tech._id)
              }
            }
          }
          
          if(matchtechIds.length>0){
            obj.status="matched";
            obj.recent=false,
            obj.technician=matchtechIds;
            
            matchedArray.push(obj)
          }else{
            unMatched.push(complaint.orderNo)
          }
         
        }
      
          //async await
          async function processComplaints(matchedArray:any) {
         
            for (const ele of matchedArray) {
              try {
                await (this.genericService.updateById(apiType.product, ele,ele.complaintId ).toPromise() as Promise<void>)
                .then((data)=>{
              })
              } catch (error) {
          
              }
            }
          }
      
          // Call the async function
          processComplaints.call(this, matchedArray)
          .then(() => {
            const status = {
              matched: matchedArray,
              unmatched: unMatched,
              success: unMatched.length === 0
            };
            
            // Update the status through the service
            this.shareDataService.updateStatus(status);

            if(unMatched.length > 0) {
              this.popupService.openModal({error: true}, "No distributor matched for the following order numbers: " + unMatched.join(", "));
            } else {
              this.popupService.openModal({success: true}, "Complaints sent successfully");
            }
          })
          .catch((error) => {
            this.shareDataService.updateStatus({
              error: true,
              message: "Complaints not sent"
            });
            alert("Complaints not sent");
          });
      }
    });
      
      
    }


        deleteData(menuDetail,data){
          const  password = prompt('please enter a password to delete?')
          if(password == '4512'){
          if(menuDetail.menu == MenuIds.productList){
            this.deleteService.deleteProduct(data._id)
          }
          if(menuDetail.menu == MenuIds.purchaseList){
            this.genericService.deleteSingle(apiType.purchase,data._id)
            .subscribe({
              next:(result:any)=>{
                if(result.success){
                  this.popupService.openModal(TriggerNames.success,"Purchase deleted successfully")

                }
              },
              error:(error)=>{
                this.popupService.openModal(TriggerNames.error,"Error in deleting Purchase")
              }
            })
          }
        }
          if(menuDetail.menu == MenuIds.inventory){
           //remove stock from add/edit purchase
           this.router.navigate([`purchase/new-purchase/${data._id}`])

          }
       
        }







    openInvoice(invoice, tableId) {
      let apiEndPoint = apiType.sale  
      if(tableId === MenuIds.purchaseList){
          apiEndPoint = apiType.purchase;
          this.genericService.getPdfInvoice(apiEndPoint, invoice._id).subscribe((data: any) => {
            // console.log('invoice pdf data', data);
            var blob = new Blob([data], { type: 'application/pdf' });
            this.pdf = URL.createObjectURL(blob);
            let win: any = window.open(this.pdf, '', 'height=650,width=840');
      
            var popupTick = setInterval(() => {
              if (win.closed) {
                clearInterval(popupTick);
                // console.log('window closed!');
              }
            }, 500);
          });
  
      }else {
          apiEndPoint = apiType.sale  
          // this.genericService.getSingle(apiEndPoint, invoice._id).subscribe((data: any) => {
            //if same productId then sum the sale and quantiy and make invoice accordingly
             console.log('invoice ad edit popup', {...invoice});
               let sale = invoice
                this.invoicePDf.generatePDF(sale);
             sale.saleDetail = invoice.saleDetail.reduce((acc, curr) => {
              const existingItem = acc.find((item) => item.productId === curr.productId);
              if (existingItem) {
                existingItem.saleQuantity += curr.saleQuantity;
                existingItem.saleDiscount += curr.saleDiscount || 0;
                existingItem.productProfit += curr.productProfit || 0;
                existingItem.totalPrice += curr.totalPrice;
              } else {
                acc.push({ ...curr });
              }
              return acc;
            }, []);
            
         
            console.log('sale', sale);
          // this.invoicePDf.generatePDF(sale);
          // });
      }
    
      

         
          }
  

}