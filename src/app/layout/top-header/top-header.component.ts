import { Component, OnInit, HostListener } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';
import { Menu, MenuItem } from '../sidebar/menu';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss']
})
export class TopHeaderComponent implements OnInit {
  menuItems: MenuItem[] = [];
  currentUser = {
    name: '',
    avatar: '',
    role: '',
    // vendor: ''
  };
  mobileMenuOpen = false;
  openDropdownIndex: number | null = null;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.authService.getUserDetails()
      .subscribe({
        next: (user: any) => {
          if (user) {
            for (let i of Menu) {
              if (i.canView.indexOf(user.role) !== -1) {
                this.menuItems.push(i);
              }
            }
            // this.currentUser.vendor = user?.vendor;
            this.currentUser.name = user.username;
            this.routeAfterLogin();
          }
        }
      });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown')) {
      this.openDropdownIndex = null;
    }
  }

  onLogout() {
    this.authService.logOut();
    this.currentUser = {
      name: '',
      avatar: '',
      role: '',
      // vendor: ''
    };
    this.router.navigate(['users']);
    window.location.reload();
  }

  routeAfterLogin() {
    this.authService.getUserDetails()
      .subscribe((user: any) => {
        console.log("user ---------", user);
        this.router.navigate(['sale/new-sale']);
      });
  }

  toggleDropdown(index: number, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    
    if (this.openDropdownIndex === index) {
      this.openDropdownIndex = null;
    } else {
      this.openDropdownIndex = index;
    }
  }

  isDropdownOpen(index: number): boolean {
    return this.openDropdownIndex === index;
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeDropdownOnNavigate() {
    this.openDropdownIndex = null;
    if (window.innerWidth <= 768) {
      this.mobileMenuOpen = false;
    }
  }

  closeMobileMenu() {
    if (window.innerWidth <= 768) {
      this.mobileMenuOpen = false;
    }
  }
}