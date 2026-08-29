import { HttpClient } from '@angular/common/http';
import { Inject,Injectable } from '@angular/core';
import { ProcessHTTPMsgService } from '../auth/process-httpmsg.service';

import {  catchError } from 'rxjs/operators';

import { ObjToParams } from '../utilities/utility';
import { TotalComplaints, TotalUsers } from 'src/app/shared/types/totalCountTypes';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  cwsParams=null;
  user:any;
  objToParams=new ObjToParams();
  constructor( private http: HttpClient,
    private processHTTPMsgService: ProcessHTTPMsgService,
    @Inject('baseURL') private baseURL:string) {  }
   

    getAllCout(type:string,paramsObj?:any) {
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }

      return this.http
        .get<any[]>(this.baseURL +'count/' + type+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    getTotalComplaintsCount(paramsObj?:any) {
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
      return this.http
        .get<TotalComplaints[]>(this.baseURL +'count/totalComplaints'+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    getComplaintBreakDown(paramsObj?:any){
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
      return this.http
        .get<any>(this.baseURL +'count/breakdown'+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }

    getSatisfactoryCount(paramsObj?:any){
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
      return this.http
        .get<any>(this.baseURL +'count/satisfactory'+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    getTopDistributor(paramsObj?:any){
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
      return this.http
        .get<any>(this.baseURL +'count/topdistributor'+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    getComplaintBreakDownByTime(paramsObj?:any){
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
      return this.http
        .get<any>(this.baseURL +'count/timebreakdown'+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }
    getTotalUsersCount(paramsObj?:any) {
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
      return this.http
        .get<TotalUsers[]>(this.baseURL +'count/totalusers'+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }



    getAllWithQuery(type:string,paramsObj?:any) {
      let params = '';
      if(paramsObj && Object.keys(paramsObj).length>0){
        params='?'+this.objToParams.dynamicParams(paramsObj);
      }
  
      return this.http
        .get<any[]>(this.baseURL + type+params)
        .pipe(catchError(this.processHTTPMsgService.handleError));
    }


 }
