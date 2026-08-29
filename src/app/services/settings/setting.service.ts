import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { InitialSettings} from 'src/app/shared/constant/usersStyles';

@Injectable({
  providedIn: 'root'
})
export class SettingService {
  private dataSubject: BehaviorSubject<any> = new BehaviorSubject(null);
  public data$: Observable<any> = this.dataSubject.asObservable();
  localUsername:any

  constructor(authService:AuthService) {
    // Retrieve the initial data from local storage
    
    const localUser = localStorage.getItem('JWT');
    const UserRole:string = authService.getUserRole();
    this.localUsername = JSON.parse(localUser).username;
    const jsonUserSettings = localStorage.getItem(this.localUsername);
    const initStyles = InitialSettings[UserRole];
    const jsonUserSettingsJS = JSON.parse(jsonUserSettings);
    let styles:any={}, excelHeadings:any=[],resolveHeadings:any=[], otherSettings={}, downloadExcelHeadings:any=[],downloadResolveHeadings:any=[];
    if(jsonUserSettingsJS?.styles) styles = jsonUserSettingsJS.styles;
    if(jsonUserSettingsJS?.complaintHeadings) {
      alert("We are updating your system. You will need to log in again.");
      localStorage.clear()
      window.location.reload()
    }
  
    if(jsonUserSettingsJS?.excelHeadings) {
      excelHeadings = jsonUserSettingsJS.excelHeadings;
    
    }else{
      excelHeadings = Object.keys([])
    }
    if(jsonUserSettingsJS?.resolveHeadings){
      resolveHeadings = jsonUserSettingsJS.resolveHeadings;
    } else{
      resolveHeadings = Object.keys([])
    }


    //download headings
    if(jsonUserSettingsJS?.downloadExcelHeadings) {
      downloadExcelHeadings = jsonUserSettingsJS.downloadExcelHeadings;
    
    }else{
      downloadExcelHeadings = Object.keys([])
    }
    if(jsonUserSettingsJS?.downloadResolveHeadings){
      downloadResolveHeadings = jsonUserSettingsJS.downloadResolveHeadings;
    } else{
      downloadResolveHeadings = Object.keys([])
    }
    if(jsonUserSettingsJS?.otherSettings) otherSettings = jsonUserSettingsJS.otherSettings;
  
   
    if(styles && Object.keys(styles).length>0){
      for(let Key in initStyles){
    
        if(!styles[Key]) styles[Key]=initStyles[Key];
    }

    this.dataSubject.next({ styles, excelHeadings, resolveHeadings, otherSettings,downloadExcelHeadings,downloadResolveHeadings});
  }else{
     this.setData(initStyles,excelHeadings, resolveHeadings,otherSettings,downloadExcelHeadings,downloadResolveHeadings)
  }
  }

  setData(styles = {}, excelHeadings = [], resolveHeadings = [], otherSettings?: any, selectedDownloadExcelHeadings?:any, selectedDownloadResolveHeadings?:any ): void {
    // Retrieve existing data from local storage
    const existingDataString = localStorage.getItem(this.localUsername);
    const existingData = existingDataString ? JSON.parse(existingDataString) : {};
  
    // Merge new data with existing data
    const newData = {
      styles: { ...existingData.styles, ...styles },
      excelHeadings:excelHeadings,
      resolveHeadings:resolveHeadings,
      otherSettings: { ...existingData.otherSettings, ...otherSettings },
      downloadExcelHeadings:selectedDownloadExcelHeadings,
      downloadResolveHeadings:selectedDownloadResolveHeadings
     
    };
  // setData(styles = {}, complaintHeadings = {}, otherSettings?: any ): void {
  //   // Retrieve existing data from local storage
  //   const existingDataString = localStorage.getItem(this.localUsername);
  //   const existingData = existingDataString ? JSON.parse(existingDataString) : {};
  
  //   // Merge new data with existing data
  //   const newData = {
  //     styles: { ...existingData.styles, ...styles },
  //     complaintHeadings: { ...existingData.complaintHeadings, ...complaintHeadings },
  //     otherSettings: { ...existingData.otherSettings, ...otherSettings },
     
  //   };
  
    // Convert the merged data to a JSON string and store it in local storage
    const jsonString = JSON.stringify(newData);
    localStorage.setItem(this.localUsername, jsonString);
  
    // Update the data subject with the new value
    this.dataSubject.next(newData);
  }
  
}
