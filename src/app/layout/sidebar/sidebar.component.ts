import { animate, state, style, transition, trigger } from '@angular/animations';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Menu, MenuItem } from './menu';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  animations: [
    trigger('dropdownAnimation', [
      state('closed', style({
        minHeight: '0px', // Use minHeight for smoother transition
        opacity: 0,
        overflow: 'hidden'
      })),
      state('open', style({
        minHeight: '*', // Allow content to expand naturally
        opacity: 1
      })),
      transition('closed => open', [
        animate('250ms ease-out') // Reduce the duration and change easing
      ]),
      transition('open => closed', [
        animate('200ms ease-in') // Smooth ease-in for closing
      ])
    ])
  ]  
})
export class SidebarComponent implements OnInit {
  @ViewChild('sidebarContent') sidebarContent: ElementRef;
  menuItems: MenuItem[] = []
  currentUser = {
    name: '',
    avatar: '',
    role: '',
    // vendor: ''
  };
  isCollapsed = false;
  menuState = 'in';
  contentMargin = 250;
  user
  isHovered = false;
  constructor(private authService: AuthService, private router: Router ) { }

  ngOnInit(): void {

this.authService.getUserDetails()
.subscribe({
  next:(user:any)=>{
    if(user){
      for(let i of Menu){
        if(i.canView.indexOf(user.role) !== -1){
          this.menuItems.push(i)
        }
      }
      // this.currentUser.vendor=user?.vendor
      this.currentUser.name = user.username
      this.routeAfterLogin()
    }
  }
})

   }

  onLogout(){
  this.authService.logOut();
//  this.isLogged = false;

 this.currentUser ={
   name: '',
   avatar: '',
   role : '',
  //  vendor: ''
 };

 this.router.navigate(['users']);
 window.location.reload(); 
}

routeAfterLogin(){
  this.authService.getUserDetails()
     .subscribe((user:any)=>{
   console.log("user inside sidebar ", user)
      //  if(user){
      //    this.currentUser.name = user.username
         this.router.navigate(['sale/new-sale'])
       
      //    this.router.navigate(['complaints/recent'])
      //  }
     
       
     })
   }
  toggleDropdown(item: any) {
    item.isOpen = !item.isOpen;
    item.animationState = item.isOpen ? 'open' : 'closed';

    if (item.isOpen) {
      setTimeout(() => this.scrollToDropdown(item), 0);
    }
  }
  
  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.updateContentMargin();
  }
  onMouseEnter() {
    if (this.isCollapsed) {
      this.isHovered = true;
    }
  }

  onMouseLeave() {
    this.isHovered = false;
  }
  updateContentMargin() {
    this.contentMargin = this.isCollapsed ? 80 : 250;
  }
  scrollToDropdown(item: any) {
    setTimeout(() => {
      const dropdownElement = this.sidebarContent.nativeElement.querySelector(`#dropdown-${item.id}`);
      if (dropdownElement) {
        const containerRect = this.sidebarContent.nativeElement.getBoundingClientRect();
        const dropdownRect = dropdownElement.getBoundingClientRect();
  
        // Add a delay to allow the animation to finish first
        setTimeout(() => {
          if (dropdownRect.bottom > containerRect.bottom) {
            const scrollTop = this.sidebarContent.nativeElement.scrollTop + (dropdownRect.bottom - containerRect.bottom) + 20; // 20px extra for padding
            this.sidebarContent.nativeElement.scrollTo({ top: scrollTop, behavior: 'smooth' });
          }
        }, 100); // Small delay (100ms) to allow the animation to settle
      }
    }, 0);
  }
  
}
