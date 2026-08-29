
import { NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';


// export class DateFormat{

//     excelDateToJSDate =function(dateToFormat) {
//         let date = new Date(dateToFormat)
//         let newDate = new Date(Math.round((date - 25569)*86400*1000));
       
//    //   const yyyy = newDate.getFullYear();
//    //   let mm = newDate.getMonth() + 1; // Months start at 0!
//    //   let dd = newDate.getDate();
     
//    //   if (dd < 10) dd = '0' + dd;
//    //   if (mm < 10) mm = '0' + mm;
     
//    //   const formatted_dd_mm_yy = dd + '-' + mm + '-' + yyyy;
//    //   const finalDate = new Date(formatted_dd_mm_yy);
//      let finalDate =  newDate.toISOString().slice(0,10);
//    if (finalDate.includes("T00:00:00.000Z")) {
//      finalDate = finalDate.replace("T00:00:00.000Z", "");
//    }
//         return finalDate
//      }

// }


export class DateFormat{

    excelDateToJSDate =function(dateToFormat) {
        let date:any = new Date(dateToFormat)
        let newDate = new Date(Math.round((date - 25569)*86400*1000));
       
   //   const yyyy = newDate.getFullYear();
   //   let mm = newDate.getMonth() + 1; // Months start at 0!
   //   let dd = newDate.getDate();
     
   //   if (dd < 10) dd = '0' + dd;
   //   if (mm < 10) mm = '0' + mm;
     
   //   const formatted_dd_mm_yy = dd + '-' + mm + '-' + yyyy;
   //   const finalDate = new Date(formatted_dd_mm_yy);
     let finalDate =  newDate.toISOString().slice(0,10);
   if (finalDate.includes("T00:00:00.000Z")) {
     finalDate = finalDate.replace("T00:00:00.000Z", "");
   }
        return finalDate
     }
     convertNgbDateToISOString(date: NgbDateStruct): string {
      if (date) {
        // Create a Date object
        // Note: month is 0-indexed in JavaScript Date, so we subtract 1
        const jsDate = new Date(date.year, date.month - 1, date.day);
        
        // Adjust for local timezone offset
        const tzOffset = jsDate.getTimezoneOffset() * 60000; // offset in milliseconds
        const localISOTime = (new Date(jsDate.getTime() - tzOffset)).toISOString().slice(0, -1);
        
        // Return the date part only (YYYY-MM-DD)
        return localISOTime.split('T')[0];
      }
      return '';
    }
     fromISOString(dateStr: string): NgbDateStruct {
      const date = new Date(dateStr);
      return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate()
      };
    }
}




 