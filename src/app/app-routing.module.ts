import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './services/auth/auth-guard.service';
import { Role, VendorName } from './shared/constant/roles';

const routes: Routes = [

  {
    path: 'sale',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin, Role.user ] },
    loadChildren: () => import('./sale/sale.module')
        .then(m => m.SaleModule, )
  },
  {
    path: 'purchase',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin, Role.user ] },
    loadChildren: () => import('./purchase/purchase.module')
        .then(m => m.PurchaseModule, )
  },

  {
    path: 'finance',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin, Role.user ] },
    loadChildren: () => import('./finance/finance.module')
        .then(m => m.FinanceModule, )
  },
  {
    path: 'people',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin, ] },
    loadChildren: () => import('./people/people.module')
        .then(m => m.PeopleModule, )
  },
  
  {
    path: 'product',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin,Role.user ] },
    loadChildren: () => import('./products/products.module')
        .then(m => m.ProductsModule, )
  },
  {
    path: 'shipping',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin, Role.user ] },
    loadChildren: () => import('./shipping/shipping.module')
        .then(m => m.ShippingModule, )
  },
  {
    path: 'alfalahFeature',
    canActivate: [AuthGuard],
    data: { roles: [Role.posAdmin, ] },
    loadChildren: () => import('./alflah-feature/alflah-feature.module')
        .then(m => m.AlflahFeatureModule, )
  },

  {
    path: 'users',
    loadChildren: () => import('./users/users.module')
        .then(m => m.UsersModule)
  },
  {
    path: 'settings',
    loadChildren: () => import('./settings/settings.module')
        .then(m => m.SettingsModule)
  },
  {
    path: 'reporting',
    loadChildren: () => import('./reporting/reporting.module')
        .then(m => m.ReportingModule)
  },
  {
  path: 'user-reports',
  loadChildren: () =>
    import('./user-reports/user-reports.module')
      .then(m => m.UserReportsModule)
}


];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    initialNavigation: 'enabledBlocking'
})],
  exports: [RouterModule]
})
export class AppRoutingModule { }
