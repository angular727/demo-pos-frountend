import { Component, OnInit } from '@angular/core';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { UserService } from 'src/app/services/utilities/user.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

import { Role, VendorName } from 'src/app/shared/constant/roles';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {

  
  accounts=[];
activeAccounts=[];
technicianAccounts:any=[];
customerAccount=[];
freezeAccounts=[]
fnaAccounts=[]
territory='';
loader:boolean = true
searchTerm:string='';
vendorName = VendorName.Uppercase;
nccAccounts:any = []
  active = 1;
  user:any;
  posUsers:any = []
  constructor(
     private popupService:PopupService,
     private genericService:GenericService, private userService:UserService) { }
  ngOnInit(): void {   
          this.getUsers()
          // this.freezeUsers()
          
  }

  getUsers( ){
      this.userService.getUsers(apiType.users)
      .subscribe({
        next:(accounts)=>{
          this.loader = false
          if(accounts?.length>0){
            this.accounts= accounts.filter(account => account.role!= Role.admin);;

        
        this.activeAccounts= this.accounts.filter(account => account.active);

        this.posUsers= this.accounts.filter(account => account.role== Role.user);
        this.customerAccount= this.accounts.filter(account => account.role== 'Customer' && account.status == 'Active' || account.status == '');

        this.freezeAccounts = accounts.filter(account => account.status === 'Freeze');
          }
          
       
        }
      })
    




  }




  viewPassword(id: string) {
  this.genericService.getByKeyValue(apiType.sideusers, 'user', id).subscribe((data: any) => {
    if (data && data.length > 0) {
      const userData = data[0];

      const options = {
        triggerName: TriggerNames.viewPassword,
        message: "View User Info",
        data: userData    // ✅ poora object bhej rahe hain
      };

      this.popupService.openModal(options.triggerName, options).subscribe({
        next: (res) => {
          // handle response if needed
        }
      });
    }
  });
}





}

