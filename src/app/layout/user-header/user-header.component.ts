import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-user-header',
  templateUrl: './user-header.component.html',
  styleUrls: ['./user-header.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class UserHeaderComponent implements OnInit {
  @Input() user: any;
  @Input() isCollapsed: boolean = false;
  @Input() isHovered: boolean = false;
  @Output() logout = new EventEmitter<void>();
   userName: string = '';
  constructor(private router: Router, private elementRef: ElementRef , private authService: AuthService) { }
@HostListener('document:click', ['$event'])
clickout(event: Event) {
  if (!this.elementRef.nativeElement.contains(event.target)) {
    this.isUserMenuOpen = false;
  }
}
  isUserMenuOpen: boolean = false;

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
    console.log('User menu toggled. isUserMenuOpen:', this.isUserMenuOpen);
  }

  logoutUser() {
    this.logout.emit();
  }
  ngOnInit(): void {
      this.authService.getUserDetails()
          .subscribe({
            next: (user: any) => {
              if (user) {
                this.userName = user.name;
              }
            }
          });
  }

}
