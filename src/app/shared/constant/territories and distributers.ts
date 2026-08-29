import { DistributorsArr } from "./distributors";

export class Distributors {
    territory: string[];
  
    constructor(territory: any) { 
      this.territory = territory;
    }
  
    getDistributorsTerritoryWise = () => {
      let filteredDistributors = DistributorsArr.filter((distributor) => {
        for(let territory of this.territory ){
          if(distributor['Territory'] == territory){
            return territory;
          }

        }
         
      });
      return filteredDistributors;
    }
  }
