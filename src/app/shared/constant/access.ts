
import { Role } from './roles'
const Permissions = {
    [Role.user]: {
        complaint:['create', 'read', ],
        pending:['create', 'read' ],
        resolve:[ 'read' ],
        territory:[ 'read' ],
        account:[ 'read' ],
        uploadExcel:[ 'read' ,'create'],
        cciFeedback:[ 'read', 'update' ],
    },
   
    [Role.posAdmin]: {
        complaint:['create', 'read', 'update', 'delete'],
        pending:['create', 'read', 'update', 'delete'],
        resolve:['create', 'read', 'update', 'delete'],
        territory:[ 'read' ],
        account:[ 'read','create','update' ],
        users:[  'update','read'],
        nccNotApproved:[ 'read']
    },
    
    
}



export class PermissionsByRole {
    role: string;
    constructor(role: any) { 
      this.role = role;
    
    }
  
    getPermitionDetails = () => {
      let permissions = Permissions[this.role]
      return permissions;
    }
  }
