import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { SettingsService } from 'src/app/services/settings.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { StatusMap } from 'src/app/services/utilities/utility.service';
import { TriggerNames } from '../../constant/popupTriggers';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Role } from '../../constant/roles';


@Component({
  selector: 'app-complaint-detail',
  templateUrl: './complaint-detail.component.html',
  styleUrls: ['./complaint-detail.component.scss']
})
export class ComplaintDetailComponent implements OnInit {
  @Input() data:any;
  @Input() options:any;
  
  
  hasAccessToNCCFeedback: boolean = false;
  
  hasAccessToVendorFeedback: boolean = false;
  hasAccessToCCIFeedback: boolean = false;
  constructor(private ngbActiveModal: NgbActiveModal, private fb:FormBuilder, 
   
     private settingsService:SettingsService, private popupService: PopupService, private authService:AuthService) { }
  complaints: any = null
  colorSetting:any={}
  picsArr = ['beforePic', 'afterPic', 'shopPic', 'optionalPic', 'compressorPic', 'otherPartsPic', 'moreOtherPartsPic',
    'servicePic', 'closeComplaintPic', 'gasLeakPic'
  ]

  showPreviousFeedback: boolean = false;
  hasAccessToDistributor: boolean = false;

  imagePreviewSubscription:any
  

  ngOnInit(): void {
    const role = this.authService.getUserRole()

      if(this.data){
      if (Array.isArray(this.data)) {
        this.complaints = this.data.map(item=> {
          item.feedback = false 
          return item
        })
      } else {
        this.data.feedback = false
        this.complaints = [this.data]
      }
    }
 
 
    this.colorSettings();
    console.log("complaints inside detail", this.complaints, this.options)
  }
  closeModal(){
    this.ngbActiveModal.dismiss('Cross Click')
  }

  complaintStatusResolve(status, type){
    if(type == 'class'){
      return StatusMap[status]?.class
    }else{
      return StatusMap[status]?.text
    }
   
  }

    openImagePreview(imageObject: any) {
      // Create a copy of the image object to avoid mutations
      const imageData = { ...imageObject, src: imageObject.url };
      
      this.imagePreviewSubscription = this.popupService
        .openModal(TriggerNames.image, imageData)
        .subscribe({
          next: (result: any) => {
            if (result) {
              console.log('Preview result:', result);
            }
          },
          error: (error) => {
            console.error('Preview error:', error);
          }
        });
    }
  colorSettings() {
    this.settingsService.getGlobalSettings().subscribe(settings => {
      if (settings?.styling) {
        this.colorSetting = settings?.styling
      console.log('Global settings: in dashboard', this.colorSetting );
    }
    })
    
   }
   togglePreviousFeedback() {
    this.showPreviousFeedback = !this.showPreviousFeedback;
  }


  submitedFeedback(feedback) {
    console.log("feedback success",  feedback)
    this.complaints = this.complaints.filter(complaint => complaint._id != feedback._id)
    if(this.complaints.length == 0){
      this.closeModal()
    }
  }

  // Getter methods for easy template access


   complaintStatus(field){
    return StatusMap[field]
   }

   
}
