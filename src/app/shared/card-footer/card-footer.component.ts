import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { TriggerNames } from '../constant/popupTriggers';

@Component({
  selector: 'app-card-footer',
  templateUrl: './card-footer.component.html',
  styleUrls: ['./card-footer.component.scss']
})
export class CardFooterComponent implements OnInit {
@Input() complaint:any
@Output() next = new EventEmitter()
  constructor(private popupService :PopupService) { }

  ngOnInit(): void {
  }
  openFeedbackModal(){
    this.popupService.openModal(TriggerNames.vendorFeedback, this.complaint)
    .subscribe({
      next: (result) => {
        if(result){
          this.next.emit(result)
        }
      }
    })
  }
}
