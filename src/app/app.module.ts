import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { ProcessHTTPMsgService } from './services/auth/process-httpmsg.service';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor, UnauthorizedInterceptor } from './services/auth/auth.interceptor';
import { environment } from 'src/environments/environment';

import { AuthService } from './services/auth/auth.service';
import { AngularFireModule } from "@angular/fire/compat";
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LayoutModule } from './layout/layout.module';
import { UsersModule } from './users/users.module';
import { LoadingInterceptor } from './services/utilities/routing-intercept.service';
import { ServerModule } from '@angular/platform-server';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
// import { LoadingService } from './services/utilities/lazzy-loading.service';
// import { LoadingInterceptor } from './services/utilities/routing-intercept.service';

@NgModule({
  declarations: [
    AppComponent,
    
  ],
  imports: [
    BrowserModule.withServerTransition({ appId: 'serverApp' }),
    // NgbNavModule,
    AppRoutingModule,
    HttpClientModule,
    LayoutModule,
    UsersModule,
    // ServerModule,
    AngularFireModule,
    BrowserAnimationsModule,
    
    AngularFireModule.initializeApp(environment.firebase),
  ],
  providers: [
    ProcessHTTPMsgService,
    AuthService,
  DatePipe,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: UnauthorizedInterceptor,
      multi: true
    },
    // LoadingService,
    LoadingInterceptor,
    // { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
    {
      provide: APP_INITIALIZER,
      useFactory: (loadingInterceptor: LoadingInterceptor) => () => loadingInterceptor.setup(),
      deps: [LoadingInterceptor],
      multi: true
    },
    { provide: 'baseURL', useValue: environment.baseURL }],
  bootstrap: [AppComponent]
})
export class AppModule { }
