import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ObjToParams } from './utilities/utility';
import { ProcessHTTPMsgService } from './auth/process-httpmsg.service';
import { HttpParams } from '@angular/common/http'; // Import karein
@Injectable({
  providedIn: 'root'
})
export class UniversalReportService {
  
  // Aapki utility class ka instance jo dynamicParams method rakhti hai
  private objToParams = new ObjToParams();
  
  // Backend API ka endpoint
  private endpoint = 'universal-report';

  constructor(
    private http: HttpClient,
    private processHTTPMsgService: ProcessHTTPMsgService,
    @Inject('baseURL') private baseURL: string
  ) { }



// universal-report.service.ts mein check karein
getReport(params: any) {
  let httpParams = new HttpParams()
    .set('reportType', params.reportType)
    .set('startDate', params.startDate)
    .set('endDate', params.endDate)
    .set('page', params.page.toString())
    .set('limit', params.limit.toString());

  // YE LINE ADD KAREIN:
  if (params.userId) {
    httpParams = httpParams.set('user', params.userId);
  }
if (params.search) {
  httpParams = httpParams.set('search', params.search);
}
  // Columns loop...
  params.columns.forEach((col: string) => {
    httpParams = httpParams.append('columns', col);
  });

 const url = this.baseURL.endsWith('/') ? `${this.baseURL}${this.endpoint}` : `${this.baseURL}/${this.endpoint}`;
return this.http.get(url, { params: httpParams });
}
  /**
   * Browser mein Direct download link open karne ke liye (Excel File)
   * @param filters Same filters as above
   */
  downloadExcelDirectly(filters: any) {
    // Original filters ko chhere baghair export flag add karna
    const exportFilters = { ...filters, isExport: 'true' };
    
    // URL parameters generate karna
    const params = this.objToParams.dynamicParams(exportFilters);
    
    // Mukammal URL banana
    const url = this.baseURL + this.endpoint + '?' + params;
    
    // New tab mein open karna takay backend file download karwa sakay
    window.open(url, '_blank');
  }

  /**
   * Excel file ko as a Blob download karne ke liye (Agar window.open use nahi karna)
   */
exportToExcel(filters: any): Observable<Blob> {
  let params = new HttpParams()
    .set('reportType', filters.reportType)
    .set('startDate', filters.startDate)
    .set('endDate', filters.endDate);

  // YE 3 LINES ADD KAREIN:
  if (filters.userId) {
    params = params.set('user', filters.userId);
  }
  if (filters.search) {
  params = params.set('search', filters.search);
}

  if (filters.columns) {
    filters.columns.forEach((col: string) => {
      params = params.append('columns', col);
    });
  }

  return this.http.get(this.baseURL + this.endpoint + '/excel', {
    params,
    responseType: 'blob'
  }).pipe(catchError(this.processHTTPMsgService.handleError));
}
}