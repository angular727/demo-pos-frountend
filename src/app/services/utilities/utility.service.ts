import { MenuIds } from "src/app/shared/constant/columns";

// Create an interface for status mapping
interface StatusConfig {
  text: string;
  class: string;
}
export const HeadingResolved = (val,heading)=>{
    const keys = heading.split('.');
    let value = val;
    let feedback = ''
  
  
    if(heading=='beforePic' || heading=='afterPic' || heading=='shopPic' || heading=='optionalPic'){
      if(value[keys[0]]?.url)   return value[keys[0]]?.url
    
    }else {
       return value[keys[0]];
    }
}

export const generateShortInvoice = (): string => {
  const device = getDeviceCode2(); // e.g. "A1"
  const ts = Date.now().toString().slice(-7);
  return `${device}-${ts}`;
};

const getDeviceCode2 = (): string => {
  let code = localStorage.getItem("deviceCode2");
  if (!code) {
    code = Math.random().toString(36).substring(2, 4).toUpperCase(); // 2 chars
    localStorage.setItem("deviceCode2", code);
  }
  return code;
};




export const StatusMap: { [key: string]: StatusConfig } = {
  'synced': { 
    text: 'Synced',
    class: 'badge bg-secondary'
  },
  'pending': { 
    text: 'Pending',
    class: 'badge bg-warning text-dark'
  },
  'unMatched': { 
    text: 'Pending',
    class: 'badge bg-warning text-dark'
  },
  'received': { 
    text: 'Pending',
    class: 'badge bg-warning text-dark'
  },
  'resolved': { 
    text: 'Resolved by Technician',
    class: 'badge bg-success'
  },
  'vendorAppr': { 
    text: 'Awaiting NCC Approvel',
    class: 'badge bg-info'
  },
  'nccByPass': { 
    text: 'NCC Approved',
    class: 'badge bg-primary'
  },
  'nccAppr': { 
    text: 'NCC Approved',
    class: 'badge bg-primary'
  },
  'failed': { 
    text: 'Failed',
    class: 'badge bg-danger'
  }

}


export const MenuIdsResolved = {
  [MenuIds.productList]: { 
    text: 'All Products',
   
  },
    [MenuIds.inventory]: { 
    text: 'Inventory',
   
  },
  [MenuIds.purchaseReturnList]: { 
    text: 'Purchase Return List',
   
  },
  [MenuIds.purchaseList]: { 
    text: 'Purchases',
   
  },
  [MenuIds.customers]: { 
    text: 'Customers',
   
  },
  [MenuIds.suppliers]: { 
    text: 'Suppliers',
   
  },
  [MenuIds.transactionList]: { 
    text: 'Transactions',
   
  },
  [MenuIds.bankAccountList]: { 
    text: 'Bank Accounts',
   
  },
  [MenuIds.matchedComplaint]: { 
    text: 'Matched Complaint',  
   
  },
  [MenuIds.nccHistory]: { 
    text: 'NCC History',
    
  },
  [MenuIds.nccNotApproved]: { 
    text: 'NCC Pending Approval',
    
  },
  [MenuIds.expense]: { 
    text: 'Expense ',
   
  },
  [MenuIds.shipping]: { 
    text: 'Shipping',
   
  },
  [MenuIds.receivedComplaint]: { 
    text: 'Received Complaint',
   
  },
  [MenuIds.customerLedger]: { 
    text: 'Customer Ledger',
   
  },
 
  [MenuIds.lowStock]: { 
    text: 'Low Stock',
   
  },
  [MenuIds.agingReport]: { 
    text: 'Aging Report',
  },
  [MenuIds.supplierLedger]: { 
    text: 'Supplier Ledger',
   
  },
  [MenuIds.saleList]: { 
    text: 'Sales',
   
  },
  [MenuIds.onlineOrder]: { 
    text: 'Online Orders',
   
  },
  [MenuIds.employee]: { 
    text: 'employees',
   
  },
  [MenuIds.patient]: { 
    text: 'patients',
  },
  [MenuIds.cashFlow]: { 
    text: 'Cash Flow',
  },
  [MenuIds.returnList]: { 
    text: 'Return List',
  },
  [MenuIds.productProfit]: {
    text: 'Product Profit',
  },
    [MenuIds.onlineOrder]: {
    text: 'online-order',
  },
  [MenuIds.OnlineOrderDone]: {
    text: 'Online Order Done',
  },
  [MenuIds.stockReport]: {
    text: 'Stock Report',
  },
   [MenuIds.saleReport]: {
    text: 'Sale Report',
  },
}