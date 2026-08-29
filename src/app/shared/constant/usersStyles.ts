import { Role } from "./roles"
export interface GlobalSettings {
    styling: {
      tableHeaderColor: string;
    //   tableBodyColor: string;
      sidebarColor: string;
      columnWidth: string;
      buttonColor: string;
      sortOrder: string;
      tableResposive: string;
      tableFullText: string;
      tableWrap: string;
      perPage: string
    };
  }

export  interface TableSettings {
    visibleColumns: Set<string>;
    columnOrder?: string[]; 
}

export const InitialSettings = {

    [Role.posAdmin]: {
        tableHeaderColor: '#AE1313',
        // tableBodyColor: '#28334A',
        sidebarColor: '#842e2e',
        columnWidth: '100px',
        buttonColor: '#ae1313',
        perPage: '50',
        sortOrder: 'desc',
        tableResposive: 'responsive',
        tableFullText: 'full',
        tableWrap: 'wrap'
    },
    [Role.user]: {
        sidebarColor: '#A02334',
        tableHeaderColor: '#A02334',
        scrollBarColor: '#A02334',
        tabelWidth: 'responsive',
        topNavColor: '#A02334',
        perPage: '50',
        buttonColor:'#ae1313',
        tableResposive: 'responsive',
        tableFullText: 'full',
        tableWrap: 'wrap'
    },
  
    

}