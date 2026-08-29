import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { ProcessHTTPMsgService } from './process-httpmsg.service';

interface AuthResponse {
  status: string;
  success: string;
  token: string;
}

interface JWTResponse {
  status: string;
  success: string;
  user: any;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  tokenKey= 'JWT';
  isAuthenticated: Boolean = false;
  username = new BehaviorSubject(undefined);
  userDetail = new BehaviorSubject(undefined);
  authToken: any = undefined;
  userId= new BehaviorSubject(undefined);
  roleAs: any;
  isAdminStatus:Boolean=false;
  userRole:any;
  territory:string[];
  private userSubject: BehaviorSubject<any>;
  public user: Observable<any>;
  constructor(
    private http: HttpClient,
    private processHTTPMsgService: ProcessHTTPMsgService,
    @Inject('baseURL') private baseURL:string
  ) {
   
  }

  checkJWTtoken() {
    this.http.get<JWTResponse>(this.baseURL + 'users/checkJWTtoken').subscribe(
      (res) => {
     

       if(res.user) this.userDetail.next(res.user);
       this.isAdminStatus =res.user.admin;
       this.userRole = res.user.role;
       this.territory = res.user.territory
       this.sendUsername(res.user.username);
        this.userId.next(res.user._id);
        
      },
      (err) => {
 
        this.destroyUserCredentials();
      }
    );
  }

  sendUsername(name:any) {    
   
    this.username.next(name);
  }

  clearUsername() {
    this.username.next(undefined);
  }

  loadUserCredentials() {
    const credentials = JSON.parse(localStorage.getItem(this.tokenKey) as string);
    if (credentials && credentials.username !== undefined) {
      this.useCredentials(credentials);
      if (this.authToken) {
        this.checkJWTtoken();
      }
    }
  }

  storeUserCredentials(credentials: any) {
    localStorage.setItem(this.tokenKey, JSON.stringify(credentials));
    this.useCredentials(credentials);
    this.loadUserCredentials()
  }

  useCredentials(credentials: any) {
    this.isAuthenticated = true;
  
    this.sendUsername(credentials.username);
    this.authToken = credentials.token;
  }

  destroyUserCredentials() {
    this.authToken = undefined;
    this.userId.next(undefined)
    this.clearUsername();
    this.isAuthenticated = false;
    localStorage.removeItem(this.tokenKey);
  }

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      method: 'POST',
    }),
  };


  logIn(user: any): Observable<any> {
    return this.http.post<AuthResponse>(this.baseURL + 'users/login',
      {'username': user.username, 'password': user.password})
      .pipe( map(res => {
          this.storeUserCredentials({username: user.username, isAdmin:user.isAdmin, token: res.token});
          return {'success': true, 'username': user.username };
      }),
       catchError(error => this.processHTTPMsgService.handleError(error)));
  }
 
  signUp(user: any): any {
  return  this.http
      .post(this.baseURL + 'users/signup', user, this.httpOptions);
     
  }

  
  

  logOut() {
    this.destroyUserCredentials();
    window.location.reload()
  }

  isLoggedIn(): Boolean {
    return this.isAuthenticated;
  }

  getUserName(): Observable<any> {
    return this.username.asObservable();
  }

  
  getUserDetails(){
    return this.userDetail.asObservable();
  }
  getUserId(){
    return this.userId.asObservable();
  }
  
  isAdmin(){
    
      return this.isAdminStatus
  }
  getUserRole():string{
  
    
      return this.userRole
  }
  getTerritory(){
      return this.territory
  }
  getToken(): string {
    return this.authToken;
  }




  // User ki details (maslan Role) update karne ke liye
updateUser(userId: string, updateData: any): Observable<any> {
  return this.http
    .put(this.baseURL + 'users/' + userId, updateData, this.httpOptions)
    .pipe(
      catchError(error => this.processHTTPMsgService.handleError(error))
    );
}
  
}
