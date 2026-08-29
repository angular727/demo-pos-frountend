import { Injectable } from '@angular/core';
import { PermissionsByRole } from 'src/app/shared/constant/access';
import { AuthService } from '../auth/auth.service';
import { BehaviorSubject, Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AccessService {
 // Simulating asynchronous permission loading
 private permissionsSubject: BehaviorSubject<{ [role: string]: string[] }> = new BehaviorSubject({});
 permissions$: Observable<{ [role: string]: string[] }> = this.permissionsSubject.asObservable();

  constructor(private authService:AuthService) { }

permissions:any
getPermistionsByRole(role:any){
  
  let permission = new PermissionsByRole(role)
  this.permissions = permission.getPermitionDetails()
  return  this.permissions
}

hasPermission( permission: string, component:string, role?: string,): boolean {
      let userRole;
      if(!role){
        userRole= this.authService.getUserRole();
      }else{
        userRole=role
      }
      const rolePermissions = this.getPermistionsByRole(userRole);
      
      if(rolePermissions[component]) return rolePermissions[component].includes(permission);
      else return false
      
}

}
