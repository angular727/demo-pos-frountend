import { Pipe, PipeTransform } from '@angular/core';
import { StatusMap } from 'src/app/services/utilities/utility.service';

@Pipe({
  name: 'visiblecolumn',
  pure: true
})
export class VisiblecolumnPipe implements PipeTransform {
  statusMap = StatusMap

  transform(row: any, column: any): any {
   
    // if (column.field === 'uploadDate' || column.field === 'resolvedDate' ) {
    //   const date = new Date(row[column.field]);
      
    //   const year = date.getFullYear();
    //   const month = String(date.getMonth() + 1).padStart(2, '0');
    //   const day = String(date.getDate()).padStart(2, '0');
    //   const hours = String(date.getHours()).padStart(2, '0');
    //   const minutes = String(date.getMinutes()).padStart(2, '0');
      
    //   return `${year}-${month}-${day} ${hours}:${minutes}`;
    // }
    if (column.field === 'syncStatus') {
     
      const status = row[column.field];
      const config = this.statusMap[status] || { 
        text: status, 
        class: 'badge bg-secondary'  // default style
      };
      return {
        text: config.text,
        class: config.class
      };
    }
   
 
    // return row[column.field];
  }


}
