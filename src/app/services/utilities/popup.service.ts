import { ApplicationRef,  EnvironmentInjector, Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject, EMPTY, Observable, Subject } from 'rxjs';

import { PopupDetails, TriggerNames } from 'src/app/shared/constant/popupTriggers';



@Injectable({
  providedIn: 'root'
})
export class PopupService {

  private technician$ = new BehaviorSubject<any>({});
  selectedTechnician$ = this.technician$.asObservable();

  private feedBack$ = new BehaviorSubject<any>({});
  selectedFeedBack$ = this.feedBack$.asObservable();

  invoices: any;
  
  private modalResultSubject = new Subject<any>();
  popupDetails:any= PopupDetails;
  triggerDetails = TriggerNames
  constructor(private appRef: ApplicationRef, private modalService: NgbModal,
    private injector: EnvironmentInjector,) {}
  

 
    openModal( view: any, message, options?) {
      
      return new Observable(observer => {
        let modalRef: NgbModalRef;
        if(this.triggerDetails[view]){
          modalRef = this.modalService.open(this.popupDetails[view].popup, this.popupDetails[view]?.options || {});
          modalRef.componentInstance[this.popupDetails[view].inputName] = message;
          if(this.popupDetails[view]?.secondInputName){
            console.log("service popup data os ", options, this.popupDetails[view].inputName)
            modalRef.componentInstance[this.popupDetails[view].secondInputName] = options;
          }

        }

    
   if (modalRef) {
    modalRef.result.then(
      (result) => {
        observer.next({ view: view, type: 'result', data: result });
        observer.complete();
      },
      (reason) => {
        observer.next({ view: view, type: 'dismissed', data: reason });
        observer.complete();
      }
    );
  } else {
    observer.complete();
  }

  return () => {
    if (modalRef) {
      modalRef.close();
    }
  };
});
}
    //   // Return an observable that completes immediately if no modal is opened
    //   return new Observable();
    // }
   


 setTechId(userId: any) {
    this.technician$.next(userId);
  }
  
 

    
}
