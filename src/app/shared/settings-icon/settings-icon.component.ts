import { Component, OnInit } from '@angular/core';
import { PopupService } from 'src/app/services/utilities/popup.service';

@Component({
  selector: 'app-icon-settings',
  templateUrl: './settings-icon.component.html',
  styleUrls: ['./settings-icon.component.scss']
})
export class SettingsIconComponent implements OnInit {

  constructor(private popupService:PopupService,) { }

  ngOnInit(): void {
  }
  openSettingModel(){
  
      this.popupService.openModal({setting:true},"settings")
   
  }

}
