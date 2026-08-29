import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/services/auth/auth.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { UserService } from 'src/app/services/utilities/user.service';
import { Role } from 'src/app/shared/constant/roles';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  showPassword: boolean=false;
  loginForm: any;
  role:any=Role;
  user;
  showLoader: boolean=false;
  closeResult=''
  constructor(private fb:FormBuilder,
    private authService:AuthService,
    private router:Router,private popupService:PopupService,
    private userService: UserService) { }

  ngOnInit(): void { 

    // this.routeAfterLogin()
    this.loginForm=this.fb.group({
      username:['',[Validators.required]],
      password:['',[Validators.required]]
    })
  }
  resetForm(){  
    this.loginForm.reset({
      username:[''],
      password:['']
    })
  }

  toggleShowPass() {
    this.showPassword = !this.showPassword;
  }
  onSubmit(){
    this.showLoader=true

    this.authService.logIn(this.loginForm.value)
    .subscribe({
      next: (res) => {
    
        this.showLoader=false;      
        this.resetForm()
        // this.routeAfterLogin()
       
        },
        error: (err)  => {
          this.showLoader =false; 
        
          this.popupService.openModal({error:true},'username or password is incorrect')
        }
      })
    }

   

}
