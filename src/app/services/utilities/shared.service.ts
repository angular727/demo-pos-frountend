
import { Inject,Injectable } from '@angular/core';
import { DistributorsArr } from 'src/app/shared/constant/distributors';
import { AuthService } from '../auth/auth.service';
import { Role } from 'src/app/shared/constant/roles';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
    territory:string[];
    role:string;
  constructor(private authService: AuthService ) { }

      getDistributorsTerritoryWise = () => {
        this.role = this.authService.getUserRole();
        this.territory = this.authService.getTerritory();

        let filteredDistributors = DistributorsArr.map((distributor) => {

            if(this.role == Role.user || this.role == Role.posAdmin){
              return distributor['SAP Distribution Name'];
            }
          for(let territory of this.territory ){
            if(distributor['Territory'] == territory){
              return distributor['SAP Distribution Name'];;
            }
  
          }
           
        });
        return filteredDistributors;
      }
  
  
}
