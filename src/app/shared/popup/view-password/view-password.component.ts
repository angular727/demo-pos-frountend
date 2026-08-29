import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/services/auth/auth.service';
import { UserService } from 'src/app/services/utilities/user.service';
import { apiType } from '../../constant/APIEndpoints';

@Component({
  selector: 'app-view-password',
  templateUrl: './view-password.component.html',
  styleUrls: ['./view-password.component.scss']
})
export class ViewPasswordComponent implements OnInit {
  @Input() data;
  @Input() message;
  password: string = '';
  userdata: any = {};
  constructor(public activeModal: NgbActiveModal , private userService:UserService , ) { }

  ngOnInit(): void {
    console.log('data', this.data);
    console.log('message', this.message);
    this.password = this.message.data?.pass;
    console.log('password', this.password);


    const userId = this.message.data?.user;
    console.log('userId', userId);
   this.userService.getSingleUser(apiType.users, userId).pipe().subscribe({
      next: (user) => {
        console.log('user', user);
        this.userdata = user;
      
      },
      error: (err) => {
        console.error('Error fetching user by ID:', err);
      }
    });
   
  }



  toggleStatus(staruser: any) {
    if (staruser === 'Active') {
      this.freezeUser();
    }
    else {
    const userId = this.message.data?.user;
    // console.log('userId');
     const status ={status:'Active' , active: true};

     console.log('apiType.users', apiType.users);
    this.userService.updateUser(apiType.users, status, userId)

    this.activeModal.close('Close click')

}
  }
  freezeUser(){
    const userId = this.message.data?.user;
    // console.log('userId');
     const status ={status:'Freeze' , active: false};

     console.log('apiType.users', apiType.users);
    this.userService.updateUser(apiType.users, status, userId)
    this.activeModal.close('Close click')
  }

}