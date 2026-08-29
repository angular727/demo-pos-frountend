import { HttpClient } from '@angular/common/http';
import { Inject,Injectable } from '@angular/core';
import { ProcessHTTPMsgService } from '../auth/process-httpmsg.service';

import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ObjToParams } from '../utilities/utility';

@Injectable({
  providedIn: 'root'
})
export class SaleService {
  invoices: any;
  invoice: any;
  objdynamicParams=new ObjToParams();
  constructor( private http: HttpClient,
    private processHTTPMsgService: ProcessHTTPMsgService,
    @Inject('baseURL') private baseURL:string) { }


    getAll(type:any) {
      return this.http
        .get<any[]>(this.baseURL + type)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    getAllWithQuery(type:string,paramsObj?:any) { 
        let params = '';
        if(paramsObj && Object.keys(paramsObj).length>0){
          params='?'+this.objdynamicParams.dynamicParams(paramsObj);
         
       }
  
        return this.http
          .get<any[]>(this.baseURL + type+ '/datewise' +params)
          .pipe(catchError(this.processHTTPMsgService.handleError));
      }
    
    create(type:any,data: any) {
      console.log('post call with: ', data);
      return this.http
        .post(this.baseURL + type, data)
        .pipe(catchError(this.processHTTPMsgService.handleError))
        
    }

    //pdf
    createInvoicePdf(type:any,data: any) {
      console.log('post call with: ', data);
      return this.http
        .post(this.baseURL + type, data,{ responseType: 'blob' })
        .pipe(catchError(this.processHTTPMsgService.handleError))
        
    }


    getPdfInvoice(type:any,id: string): Observable<any> {
      return this.http
        .get(this.baseURL + type+ '/invoice/.pdf?id='+ id,{ responseType: 'blob' })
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
    getPaginatedWithQuery(type:any,pageSize: any,page:any,paramsObj): Observable<any> {
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objdynamicParams.dynamicParams(paramsObj);
     }
      return this.http
      .get<any[]>(this.baseURL + type +'/' + pageSize + '/' + page +params)
      .pipe(catchError(this.processHTTPMsgService.handleError));
    }
  
    getPaginated(type:any,pageSize: any,page:any): Observable<any> {
      return this.http
      .get<any[]>(this.baseURL + type +'/' + pageSize + '/' + page)
      .pipe(catchError(this.processHTTPMsgService.handleError));
    }
}
