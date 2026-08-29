import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { stat } from 'fs';

import { AuthService } from 'src/app/services/auth/auth.service';
import { GenericService } from 'src/app/services/utilities/generic.service';
import { PopupService } from 'src/app/services/utilities/popup.service';
import { apiType } from 'src/app/shared/constant/APIEndpoints';
import { TriggerNames } from 'src/app/shared/constant/popupTriggers';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss']
})
export class SignUpComponent implements OnInit {
     @Input() message;
      @Input() data;
      shouldRender: boolean = true;
  showPassword: boolean=false;
  signUpForm: any;
  role:any;
  user:any
  showLoader: boolean=false;
  closeResult='';
  queryObj:any
  accountId:any;
  passwordFieldType: string = 'password'; // Controls the input field type
  passwordFieldConfirmType: string = 'password';
  constructor(private fb:FormBuilder,
    private authService:AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private genericService: GenericService,
    private popupService:PopupService
   
   ) { }



  ngOnInit(): void {


    if(this.data?.userRef?.username){
     const options = {
        triggerName: TriggerNames.success,
        message: "Account Already Exist",
        data: this.data   
      };
            this.popupService.openModal(options.triggerName, options).subscribe({
        next: (res) => {
         
        }
      });
         this.shouldRender = false;
          return;
    }else{
       console.log("no account exist");
    
    this.accountId = this.data?._id ;
    console.log("accountId", this.accountId);
    
   
    this.signUpForm=this.fb.group({
      name:['' ,[Validators.required,, Validators.maxLength(100)]],
      username:['' ,[Validators.required, , Validators.maxLength(50)]],
      password:['' ,[Validators.required, , Validators.maxLength(200)]],
      confirmPassword:['' ,[Validators.required, , Validators.maxLength(200)]],
      email:['', [Validators.required,Validators.email]],
      customerRef:[''],
      userRef:[''],
      phone:['', [Validators.required]],
      role:['admin',[Validators.required]],
      status:['Active'],
    }, { validator: this.passwordMatchValidator });
    

    if(this.accountId){
     
      this.signUpForm.patchValue({
        customerRef:this.accountId,
        userRef:this.accountId,
        role:'Customer'
      })
    }
    }
  }
  togglePasswordVisibility(type) {
    if(type === 'confirmPassword') {
      this.passwordFieldConfirmType = this.passwordFieldConfirmType === 'password' ? 'text' : 'password';
    }else{
      this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
    }
  
  }
  resetForm(){  
    this.signUpForm.reset({
    })
  }

  toggleShowPass() {
    this.showPassword = !this.showPassword;
  }
  // onSubmit(){
  //   this.showLoader=true
  // console.log(" this.signUpForm ",  this.signUpForm.value);
  // // return
  //   this.authService.signUp(this.signUpForm.value)
  //   .subscribe({
  //     next: (res:any) => {
  //       if(this.accountId){

  //         this.genericService.updateById(apiType.customer,{userRef:res._id},this.accountId).subscribe({
  //           next: (res:any) => {
  //             console.log("user id update din customer")
  //           }
  //         })
  //       }
  //       this.showLoader=false;      
        
  //       console.log(" this.signUpForm ",  this.signUpForm.value);
  //       this.resetForm()
  //       alert("successfully signup");
  //       this.router.navigate(['people/customers']);
  //       },
  //       error: (err:any)  => {
  //         this.showLoader =false; alert(err + " Please Check username or password"); 
  //       }
  //     })
  //   }
// onSubmit() {
//   this.showLoader = true;

//   let payload = { ...this.signUpForm.value };

//   if (!payload.customerRef || payload.customerRef === "") delete payload.customerRef;
//   if (!payload.userRef || payload.userRef === "") delete payload.userRef;

//   payload.vendorId = "692d47b950832ca1a965317d";

//   console.log("Backend ko bheja jane wala data:", payload);

//   this.authService.signUp(payload).subscribe({
//     next: (res: any) => {
//       if (this.accountId) {
//         this.genericService.updateById(apiType.customer, { userRef: res._id }, this.accountId).subscribe({
//           next: (res: any) => console.log("User updated in customer")
//         });
//       }
//       this.showLoader = false;
//       this.resetForm();
//       alert("Successfully signed up!");
//       this.router.navigate(['people/customers']);
//     },
//     error: (err: any) => {
//       this.showLoader = false;
//       console.error("Backend Error Details:", err);
//       alert("Error: " + (err.error?.err?.message || "Check fields again"));
//     }
//   });
// }
    passwordMatchValidator(group: FormGroup) {
      const password = group.get('password')?.value;
      const confirmPassword = group.get('confirmPassword')?.value;
      return password === confirmPassword ? null : { notMatching: true };
    }

    // getAllAccounts() {
    //   this.authService.getAllSignUpAccounts().subscribe(
    //     (data) => {
    //       // Handle the retrieved data here
    //       console.log(data); // Display or process the data as needed
    //     },
    //     (error) => {
    //       console.error('Error fetching accounts:', error);
    //     }
    //   );
    // }

    // closeModal(){
    //   this.ngbActiveModal.dismiss('Cross Click')
    // }

onSubmit() {
  if (this.signUpForm.invalid) {
    alert("Please fill all required fields.");
    return;
  }
  this.showLoader = true;
  this.authService.signUp(this.signUpForm.value).subscribe({
    next: (res: any) => {
      this.showLoader = false;
      console.log("Response:", res);
      alert("User Created Successfully!");
      this.resetForm(); 
    },
    error: (err: any) => {
      this.showLoader = false;
      alert("Signup Error: " + err);
    }
  });
}
    

    changeUserRole() {
   const userId = "6974988efbe21cf122fc1d2c";
   const payload = {  name:"Ilahi Baksh & Son's"};
   console.log("Updating user role with payload:", payload , userId);
   this.authService.updateUser(userId, payload).subscribe({
    next: (res) => {
      console.log("Role updated successfully:", res);
      if (res && res.role === 'user') {
        alert("User role updated to user successfully.");
      }
    },
    error: (err) => {
      this.showLoader = false;
      alert("Error updating role: " + err);
    }
  });
}
  }


