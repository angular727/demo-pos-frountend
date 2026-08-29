import { Injectable } from '@angular/core';
import { PermissionsByRole } from 'src/app/shared/constant/access';
import { AuthService } from '../auth/auth.service';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Role } from 'src/app/shared/constant/roles';

@Injectable({
  providedIn: 'root'
})
export class StyleService {
 // Simulating asynchronous permission loading
 private permissionsSubject: BehaviorSubject<{ [role: string]: string[] }> = new BehaviorSubject({});
 permissions$: Observable<{ [role: string]: string[] }> = this.permissionsSubject.asObservable();

  constructor(private authService:AuthService) { }



getTableColors() {
     
}

}
