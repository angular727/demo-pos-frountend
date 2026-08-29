
import {  switchMap, take } from 'rxjs/operators'; // top par add karein
import { HttpClient } from '@angular/common/http';
import { Inject,Injectable } from '@angular/core';
import { ProcessHTTPMsgService } from '../auth/process-httpmsg.service';

import { Observable, of } from 'rxjs';
import { map, catchError, timeout, } from 'rxjs/operators';
import { ObjToParams } from '../utilities/utility';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class GenericService {
  userId: any;
  invoices: any;
  invoice: any;
  objdynamicParams=new ObjToParams();
  constructor( private http: HttpClient,private authService:AuthService,
    private processHTTPMsgService: ProcessHTTPMsgService,
    @Inject('baseURL') private baseURL:string) {
      this.getUserId();
     }

   getUserId(){
          this.authService.getUserDetails()
      .subscribe((user: any) => {
        console.log("user ---------", user);
         this.userId = user?.id;
      });
    }
    getAll(type:any) {
      return this.http
        .get<any[]>(this.baseURL + type)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    create(type:any,data: any) {
      return this.http.post(this.baseURL + type, data);
      // console.log('post call with: ', data);
      // return this.http
      //   .post(this.baseURL + type, data)
      //   .pipe(catchError(this.processHTTPMsgService.handleError))
        
    }

    //pdf
    createInvoicePdf(type:any,data: any) {
      console.log('post call with: ', data);
      return this.http
        .post(this.baseURL + type, data,{ responseType: 'blob' })
        .pipe(catchError(this.processHTTPMsgService.handleError))
        
    }


    getPdfInvoice(type:any,id: string, withImage?): Observable<any> {
      let url: string;
      if(withImage){
        url = this.baseURL + type+ '/invoice/.pdf?id='+ id + '&withImage='+ true;
      }else{
        url = this.baseURL + type+ '/invoice/.pdf?id='+ id;
      }
      return this.http
        .get(url,{ responseType: 'blob' })
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }



    getBarcode(type:any,id: string): Observable<any> {
     
      return this.http
        .get(this.baseURL + type+ '/barcode/'+ id,{ responseType: 'blob' })
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    updateInvoicePdf(type:any, data: any, id:string) {
      console.log('dell with headers: ');
      return this.http
        .put(this.baseURL + type+'/reportpdf/' + id, data,{ responseType: 'blob' })
        .pipe(
          catchError((error) => this.processHTTPMsgService.handleError(error))
        )
        
    }
    getImageDirectly(url:any) {
      return this.http
        .get<any[]>(url)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    return(type:any, data: any, id:string) {
      console.log('dell with headers: ');
      return this.http
        .put(this.baseURL + type+'/return/' + id, data)
        .pipe(
          catchError((error) => this.processHTTPMsgService.handleError(error))
        )
        
    }



    getSingle(type:any,id: string): Observable<any> {
      return this.http
        .get<any>(this.baseURL + type+ '/' + id)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    getByUserId(type:any,userId: string): Observable<any> {
      return this.http
        .get<any>(this.baseURL + type+'?userId=' + userId)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    getPaginatedWithQuery(type:any,pageSize: any,page:any, paramsObj,order:any='desc'): Observable<any> {
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objdynamicParams.dynamicParams(paramsObj);
     }
      return this.http
      .get<any[]>(this.baseURL + type +'/' + pageSize + '/' + page +'/'+order +params)
      .pipe(catchError(this.processHTTPMsgService.handleError));
    }

// getPaginatedWithQuery(type: any, pageSize: any, page: any, paramsObj: any = {}, order: any = 'desc'): Observable<any> {
//   return this.authService.getUserDetails().pipe(
//     take(1), 
//     switchMap((user: any) => {
//       console.log("Current User in Service:", user); 
//       const uId = user?.id || user?._id; 
      
//       if (uId) {
//         paramsObj.user = uId; 
//       } else {
//         console.warn("UserID not found in user object!");
//       }

//       let params = '';
//       if (paramsObj && Object.keys(paramsObj).length > 0) {
//         params = '?' + this.objdynamicParams.dynamicParams(paramsObj);
//       }

//       const finalUrl = `${this.baseURL}${type}/${pageSize}/${page}/${order}${params}`;
//       console.log("Final API URL:", finalUrl); // URL check karne ke liye

//       return this.http.get<any[]>(finalUrl);
//     }),
//     catchError(this.processHTTPMsgService.handleError)
//   );
// }

  
    getPaginated(type: any, pageSize: any, page: any, searchTerm: string): Observable<any> {
      return this.http
      .get<any[]>(this.baseURL + type +'/' + pageSize + '/' + page)
      .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    getAllWithQueryForAdmin(type:string,paramsObj?:any) { 
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objdynamicParams.dynamicParams(paramsObj);
       
     }

      return this.http
        .get<any[]>(this.baseURL + type+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

getBlobWithQuery(type: string, paramsObj: any = {}): Observable<any> {
  let params = '';
  if (paramsObj && Object.keys(paramsObj).length > 0) {
    params = '?' + this.objdynamicParams.dynamicParams(paramsObj);
  }
  return this.http
    .get(this.baseURL + type + params, { responseType: 'blob' })
    .pipe(catchError(this.processHTTPMsgService.handleError));
}

// GenericService.ts mein is method ko update karein

getAllWithQuery(type: string, paramsObj: any = {}): Observable<any> {
  return this.authService.getUserDetails().pipe(
    take(1),
    switchMap((user: any) => {
      // User ID nikaalna (jo login hai)
      const uId = user?.id || user?._id;
      
      if (uId) {
        paramsObj.user = uId; // Query params mein user id add kar di
      } else {
        console.warn("User ID nahi mili!");
      }

      // Object ko query string mein convert karna
      let params = '';
      if (paramsObj && Object.keys(paramsObj).length > 0) {
        params = '?' + this.objdynamicParams.dynamicParams(paramsObj);
      }

      // Final URL with userId
      return this.http.get<any[]>(this.baseURL + type + params);
    }),
    catchError(this.processHTTPMsgService.handleError)
  );
}


    //downloadexcel
    downloadInExcel(type:string,ordering:any, bodyObject: any,headingsObj) {
      bodyObject.headingsObj = headingsObj;
         return this.http
           .post(this.baseURL +type +'/download'+'/'+ ordering, bodyObject, { responseType: 'blob' })
           .pipe(catchError(this.processHTTPMsgService.handleError))
           
       }
    downloadSelectedInExcel(type:string,ordering:any, bodyObject: any,headingsObj) {
    bodyObject.headingsObj = headingsObj;
        return this.http
          .post(this.baseURL +type +'/downloadselected'+'/'+ ordering, bodyObject, { responseType: 'blob' })
          .pipe(catchError(this.processHTTPMsgService.handleError))
          
      }


    checkIfExistWithQuery(type:string,paramsObj?:any) { 
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objdynamicParams.dynamicParams(paramsObj);
       
     }

      return this.http
        .get<any[]>(this.baseURL + type+ '/exist' +params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    checkIfExistMultiple(type:string,obj?:any) { 
      return this.http
      .post(this.baseURL + type+'/exist', obj)
      .pipe(
        catchError((error) => this.processHTTPMsgService.handleError(error))
      )
    }
    getByKeyValue(type:any,key: string,value:any): Observable<any> {
      return this.http
        .get<any>(this.baseURL + type+'?' +key+ '=' + value)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    updateById(type:any, data: any, id:string) {
      return this.http.put(this.baseURL + type + '/' + id, data);
      // console.log('dell with headers: ');
      // return this.http
      //   .put(this.baseURL + type+'/' + id, data)
      //   .pipe(
      //     catchError((error) => this.processHTTPMsgService.handleError(error))
      //   )
        
    }
    // updateByIdPDF(type:any, data: any, id:string) {
    //   console.log('dell with headers: ');
    //   return this.http
    //     .put(this.baseURL + type+'/' + id, data, { responseType: 'blob' })
    //     .pipe(
    //       catchError((error) => this.processHTTPMsgService.handleError(error))
    //     )
        
    // }

    saleReturn(returnType:any, data: any) {
      console.log('dell with headers: ');
      return this.http
        .post(this.baseURL + returnType+'return'  , data)
        .pipe(
          catchError((error) => this.processHTTPMsgService.handleError(error))
        )
        
    }
    deleteSingle(type:any,id: string) {
      console.log('dell with headers: ');
      return this.http
        .delete(this.baseURL + type+'/' + id)
        .pipe(
          catchError((error) => this.processHTTPMsgService.handleError(error))
        );
    }

    getInvoiceByType(type: string, value: string): Observable<any> {
      return this.http.get<any>(this.baseURL + `invoice?${type}=${value}`)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }


  // ============= CONNECTIVITY CHECK =============

  checkServerConnection(): Observable<boolean> {
    return this.http.get<any>(`${this.baseURL}/health`)
      .pipe(
        timeout(5000),
        map(() => true),
        catchError(() => of(false))
      );
  }

    // Batch sync sales (for offline sales)
  batchSyncSales(type: string, value: any,): Observable<{ success: boolean; syncedIds: string[] }> {
    return this.http.get<any>(this.baseURL + `invoice?${type}=${value}`)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }




    // ................ get by Users Id..................
getPaginatedWithQueryByUserId(
  type: any, 
  pageSize: any, 
  page: any, 
  userId: any, // Component se id yahan aaye gi
  paramsObj: any = {}, 
  order: any = 'desc'
): Observable<any> {
  
  // Agar userId bheji gayi hai to params mein add kar dein
  if (userId) {
    paramsObj.user = userId;
  }

  let params = '';
  if (paramsObj && Object.keys(paramsObj).length > 0) {
    params = '?' + this.objdynamicParams.dynamicParams(paramsObj);
  }

  const finalUrl = `${this.baseURL}${type}/${pageSize}/${page}/${order}${params}`;
  console.log("Final API URL:", finalUrl);

  return this.http.get<any[]>(finalUrl).pipe(
    catchError(this.processHTTPMsgService.handleError)
  );
}
// ........................get by Users Id End..................
/**
 * Makhsoos User ID ke zariye data get karne ke liye.
 * Is mein userId directly component se aati hai.
 */
getAllByUser(type: string, userId: string, paramsObj: any = {}): Observable<any> {
  if (userId) {
    paramsObj.user = userId;
  }

  let params = '';
  // Object ko query string (?search=abc&user=123) mein convert karna
  if (paramsObj && Object.keys(paramsObj).length > 0) {
    params = '?' + this.objdynamicParams.dynamicParams(paramsObj);
  }

  const finalUrl = this.baseURL + type + params;
  console.log("Requesting URL:", finalUrl);

  return this.http.get<any[]>(finalUrl).pipe(
    catchError(this.processHTTPMsgService.handleError)
  );
}






// only stock summary kay liy
getAllWithDynamicUser(type: string, paramsObj: any = {}): Observable<any> {
  let params = '';
  if (paramsObj && Object.keys(paramsObj).length > 0) {
    params = '?' + this.objdynamicParams.dynamicParams(paramsObj);
  }

  const finalUrl = this.baseURL + type + params;
  console.log("Requesting URL with Dynamic User:", finalUrl);

  return this.http.get<any[]>(finalUrl).pipe(
    catchError(this.processHTTPMsgService.handleError)
  );
}



// GenericService.ts mein

}
