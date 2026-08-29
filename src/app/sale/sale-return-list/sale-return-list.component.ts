import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { MenuIds, ReturnList } from 'src/app/shared/constant/columns';

@Component({
  selector: 'app-sale-return-list',
  templateUrl: './sale-return-list.component.html',
  styleUrls: ['./sale-return-list.component.scss']
})
export class SaleReturnListComponent implements OnInit {
  apiEndpoint = apiType.salereturn
     columns:any = ReturnList
      tableId = MenuIds.returnList
      extraParams:any={}
  constructor() { }

  ngOnInit(): void {
    
  }
//   showForm =true;
//   apiEPoint = apiType.return;
//   loading:boolean =true
//   totalSale :any =0;
//   searchQueryObj:any ={}
//   constructor( private genericService:GenericService, ) { }
//   fields = [
//     { name: 'customerName', label: 'customerName', type: 'text' },
//     { name: 'startDate', label: 'Start Date', type: 'date'  },
//     { name: 'endDate', label: 'End Date', type: 'date' },
//   ];
//   sales:any = [];
//   ngOnInit(): void {
//     this.getAllSale()
//   }


//  getAllSale(){
//   this.genericService.getPaginatedWithQuery(apiType.salereturn , 100,1, this.searchQueryObj).subscribe(
//     {
//       next: (data:any) => {
//         this.sales = data.returns;
//         console.log('Return List' , this.sales)
//         this.totalSale = this.sales.length;
//         this.loading=false
//       },
//       error: (error:any) => {
//         console.log("error",error);
//       }
//     })
 }



// openInvoice(sale){
//   this.salePopupService.openModal({invoice:true},sale)
// }
// searchQuery(result:any){
//   this.searchQueryObj = result;
//   this.getAllSale()
// }







// // ...................................PDF............................................
// excludeButtons:boolean = false
// downloadAsPDF(): void {
//   this.excludeButtons = true
 
//   const editButtons = document.querySelectorAll('.btn-edit');
//   const deleteButtons = document.querySelectorAll('.btn-delete');

//   editButtons.forEach((button: HTMLElement) => button.style.display = 'none');
//   deleteButtons.forEach((button: HTMLElement) => button.style.display = 'none');


//   setTimeout(() => {
   
//     const doc = new jsPDF();
//     const table = document.getElementById('product-table');
//     const heading = document.getElementById('pdf-heading');

//     if (heading) {
//       const textLength = heading.innerText.length;
//       const fontSize = 12;
//       const pageWidth = doc.internal.pageSize.width;
//       const textWidth = textLength * fontSize * 0.26;
//       const xPos = (pageWidth - textWidth) / 2;

//       doc.text(heading.innerText, xPos, 10);
//     }

//     if (table) {
//       doc.autoTable({
//         html: table,
//         startY: 15,
//         theme: 'grid',
//         styles: {
//           // fillColor: [100, 255, 255],
//           fontSize: 8
//         }
//       });

//       doc.save('products.pdf');
//       this.excludeButtons = false
//     } else {
//       console.error('Table element not found.');
//     }

//     editButtons.forEach((button: HTMLElement) => button.style.display = '');
//     deleteButtons.forEach((button: HTMLElement) => button.style.display = '');
//   }, 100); 
// }



// onDelete(sale: any) {
//   const confirmDelete = confirm('Are you sure you want to delete this?');
//   if (confirmDelete) {
//     this.genericService.deleteSingle(this.apiEPoint,sale._id)
//       .subscribe(() => {
//         this.sales = this.sales.filter(c => c.id !== sale._id);
//         alert(' deleted successfully.');
//         this.getAllSale()
//       }, (error) => {
//         console.error('Error deleting :', error);
//         alert('Failed to delete . Please try again later.');
//       });
//   }
// }




// products:any =[];
// apiEndpoint = apiType.salereturn;
// searchFields = [
//   { name: 'stockNo', label: 'Stock No', type: 'text', searchable: true },
//   { name: 'place', label: 'Place', type: 'text', searchable: true },
 
// ];
// columns:any = ReturnList
// footerData = []
// tableId = 'saleTable'

// }

