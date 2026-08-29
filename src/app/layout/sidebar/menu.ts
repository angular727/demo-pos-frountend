import { Role } from "src/app/shared/constant/roles";

export interface MenuItem {
  icon: string;
  text: string;
  link?: string;
  children?: MenuItem[];
  isOpen?: boolean;
  id?: number;
  animationState?: 'open' | 'closed';
  canView: Role[]
}
export const Menu: MenuItem[] = [
  {
    id: 1,
    icon: 'bi-speedometer2',
    text: 'Dashboard',
    link: 'reporting/dashboard',
    canView: [Role.posAdmin]
  },
  {
    id: 2,
    icon: 'bi-cart',
    text: 'Sales',
    children: [
 
      {
        id: 21,
        icon: 'bi-plus-circle',
        text: 'New Sale',
        link: '/sale/new-sale',
        canView: [Role.posAdmin]
      },
      {
        id: 22,
        icon: 'bi-clock-history',
        text: 'Sales History',
        link: '/sale/saleList',
        canView: [Role.posAdmin]
      },
      {
        id: 25,
        icon: 'bi-receipt',
        text: 'Today Sale',
        link: '/sale/saleReportToday',
        canView: [Role.posAdmin]
      },
      {
        id: 26,
        icon: 'bi-receipt',
        text: 'Offline Data Sync',
        link: '/sale/OfflineDataSync',
        canView: [Role.posAdmin]
      },
      {
        id: 27,
        icon: 'bi-receipt',
        text: 'Product Sale Price',
        link: '/sale/productsalePrice',
         canView: [Role.posAdmin]  
      },
      {
        id: 28,
        icon: 'bi-receipt',
        text: 'Product Sales History',
        link: '/sale/productSalesHistory',
        canView: [Role.posAdmin]
      },
      {
        id: 29,
        icon: 'bi-receipt',
        text: 'Online Orders',
        link: '/shipping/onlineOrders',
        canView: [Role.posAdmin,Role.user]
      },
      {
        id: 23,
        icon: 'bi-arrow-return-left ',
        text: 'Export',
        link: '/reporting/export',
        canView: [Role.posAdmin]
      },
       {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'Daily Stock Report',
        link: '/reporting/daily-stock-report',
       canView: [Role.posAdmin,Role.user]
       },
       {
        id: 74,
        icon: 'bi-cash-stack',
        text: 'Universal Report',
        link: '/reporting/universal-report',
        canView: [Role.posAdmin,Role.user]
       },

      // {
      //   id: 24,
      //   icon: 'bi-receipt',
      //   text: ' Sale Return',
      //   link: '/sale/saleReturn',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 25,
      //   icon: 'bi-receipt',
      //   text: ' Sale Return List',
      //   link: '/sale/saleReturnList',
      //   canView: [Role.posAdmin]
      // },
 
    ],
  canView: [Role.posAdmin , Role.user],
    isOpen: true,
    animationState: 'open'
  },
  {
    id: 3,
    icon: 'bi-box',
    text: 'Products',
    children: [
            {
        id: 31,
        icon: 'bi-list-ul',
        text: 'Products',
        link: '/product/list',
        canView: [Role.user ,Role.posAdmin]
      },
      {
        id: 31,
        icon: 'bi-list-ul',
        text: 'Stock',
        link: '/product/inventory',
        canView: [Role.posAdmin]
      },

      {
        id: 31,
        icon: 'bi-list-ul',
        text: 'Low Stock',
        link: '/product/low-stock',
        canView: [Role.posAdmin]
      },
      {
        id: 31,
        icon: 'bi-list-ul',
        text: 'Stock Valuation Report',
        link: '/product/stock_Valuation_Report',
        canView: [Role.posAdmin]
      },
      // {
      //   id: 32,
      //   icon: 'bi-upc-scan',
      //   text: 'Out of Stock',
      //   link: '/product/outOfStock',
      //   canView: [Role.posAdmin]
      // }
    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },
  {
    id: 4,
    icon: 'bi-bag',
    text: 'Purchase',
    children: [
      {
        id: 41,
        icon: 'bi-plus-circle',
        text: 'New Purchase',
        link: '/purchase/new-purchase',
        canView: [Role.posAdmin,Role.user]
      },
      {
        id: 42,
        icon: 'bi-clock-history',
        text: 'Purchase History',
        link: '/purchase/purchase-list',
        canView: [Role.posAdmin,Role.user]
      },
      // {
      //   id: 43,
      //   icon: 'bi-arrow-return-left',
      //   text: 'Purchase Record',
      //   link: '/purchase/purchaseInvoiceImg',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 43,
      //   icon: 'bi-arrow-return-left',
      //   text: 'Purchase Return',
      //   link: '/purchase/return-purchase',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 43,
      //   icon: 'bi-arrow-return-left',
      //   text: 'Purchase Return History',
      //   link: '/purchase/purchase-return-list',
      //   canView: [Role.posAdmin]
      // },

      // {
      //   id: 44,
      //   icon: 'bi-file-text',
      //   text: 'Purchase Orders',
      //   link: '/purchase/orders',
      //   canView: [Role.posAdmin]
      // }
    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },
  {
    id: 6,
    icon: 'bi-wallet2',
    text: 'Finance',
    children: [
      {
        id: 61,
        icon: 'bi-receipt',
        text: 'Cash Flow',
        link: '/finance/dailyCash',
        canView: [Role.posAdmin]
      },
      {
        id: 62,
        icon: 'bi-journal-text',
        text: 'Payment Accounts',
        link: '/finance/accounts',
        canView: [Role.posAdmin]
      },
      // {
      //   id: 63,
      //   icon: 'bi-credit-card',
      //   text: 'Payments',
      //   link: '/finance/payments',
      //   canView: [Role.posAdmin]
      // }
    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },
  {
    id: 5,
    icon: 'bi-people',
    text: 'People',
    children: [
      {
        id: 51,
        icon: 'bi-person',
        text: 'Customers',
        link: '/people/customers',
        canView: [Role.posAdmin]
      },

      {
        id: 52,
        icon: 'bi-shop',
        text: 'Suppliers',
        link: '/people/suppliers',
        canView: [Role.posAdmin]
      },   {
        id: 53,
        icon: 'bi-shop',
        text: 'Sales Man',
        link: '/people/salesManList',
        canView: [Role.posAdmin]
      },  {
        id: 54,
        icon: 'bi-shop',
        text: 'Sales Man Ledger',
        link: '/people/salesManLedger',
        canView: [Role.posAdmin]
      },
      {
        id: 55,
        icon: 'bi-people-fill',
        text: 'Customer Khata',
        link: '/people/customer-khata-list',
        canView: [Role.posAdmin]
      },
      {
        id: 56,
        icon: 'bi-journal-check',
        text: 'Khata Reports',
        link: '/people/customer-khata-report',
        canView: [Role.posAdmin]
      },

      // {
      //   id: 53,
      //   icon: 'bi-person-badge',
      //   text: 'Staff',
      //   link: '/people/staff',
      //   canView: [Role.posAdmin]
      // }
    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },

  {
    id: 5,
    icon: 'bi-people',
    text: 'Ilahi Bakhsh',
    children: [
      // {
      //   id: 51,
      //   icon: 'bi-person',
      //   text: 'patients',
      //   link: '/alfalahFeature/patients',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 52,
      //   icon: 'bi-shop',
      //   text: 'task',
      //   link: '/alfalahFeature/task',
      //   canView: [Role.posAdmin]
      // },
      {
        id: 53,
        icon: 'bi-person-badge',
        text: 'Staff',
        link: '/alfalahFeature/staff',
        canView: [Role.posAdmin]
      },
      {
        id: 53,
        icon: 'bi-person-badge',
        text: 'Attendence',
        link: '/alfalahFeature/attendence',
        canView: [Role.posAdmin]
      },
      {
        id: 53,
        icon: 'bi-person-badge',
        text: 'Today Attendence',
        link: '/alfalahFeature/todayAttendence',
        canView: [Role.posAdmin]
      },
      {
        id: 53,
        icon: 'bi-person-badge',
        text: 'Expense',
        link: '/alfalahFeature/expense',
        canView: [Role.posAdmin]
      },
      {
        id: 53,
        icon: 'bi-person-badge',
        text: 'Expense Report',
        link: '/alfalahFeature/expenseReport',
        canView: [Role.posAdmin]
      }
    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },
  // {
  //   id: 5,
  //   icon: 'bi-people',
  //   text: 'Shipping',
  //   children: [
  //     {
  //       id: 51,
  //       icon: 'bi-person',
  //       text: 'Shipping',
  //       link: '/shipping/shipping',
  //       canView: [Role.posAdmin]
  //     },
  //     // {
  //     //   id: 52,
  //     //   icon: 'bi-shop',
  //     //   text: 'Add Shipping',
  //     //   link: '/shipping/addShipping',
  //     //   canView: [Role.posAdmin]
  //     // },
  //     {
  //       id: 53,
  //       icon: 'bi-person-badge',
  //       text: 'Print-Receipt',
  //       link: '/shipping/printReceipt',
  //       canView: [Role.posAdmin]
  //     }
  //   ],
  //   canView: [Role.posAdmin],
  //   isOpen: false,
  //   animationState: 'closed'
  // },

  {
    id: 7,
    icon: 'bi-file-earmark-text',
    text: 'Reports',
    children: [
      // {
      //   id: 74,
      //   icon: 'bi-shop',
      //   text: 'customer-ledger',
      //   link: '/people/customer-ledger',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 74,
      //   icon: 'bi-file-earmark-plus',
      //   text: 'Custom Ledger',
      //   link: '/reporting/customerLedger',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 73,
      //   icon: 'bi-cash-stack',
      //   text: 'Aging Report',
      //   link: '/reporting/agingReport',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 73,
      //   icon: 'bi-cash-stack',
      //   text: 'Supplier Ledger',
      //   link: '/reporting/supplierLedger',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 72,
      //   icon: 'bi-box-seam',
      //   text: 'Product Profit',
      //   link: '/reporting/productProfit',
      //   canView: [Role.posAdmin]
      // },
      // {
      //   id: 71,
      //   icon: 'bi-graph-up',
      //   text: 'Calandar',
      //   link: '/reporting/calandar',
      //   canView: [Role.posAdmin]
      // },
      {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'Sale Report',
        link: '/reporting/saleReport',
        canView: [Role.posAdmin]
      },
         {
        id: 74,
        icon: 'bi-cash-stack',
        text: 'Cash Report',
        link: '/reporting/profitLossReport',
        canView: [Role.posAdmin]
      },
       {
        id: 75,
        icon: 'bi-cash-stack',
        text: 'Stock Report',
        link: '/reporting/stock-report',
        canView: [Role.posAdmin]
      },

      {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'OverAll Report',
        link: '/reporting/overAllReport',
        canView: [Role.posAdmin]
      },
       {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'Day By Day Sale',
        link: '/reporting/daybaydayReport',
        canView: [Role.posAdmin]
       },
       {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'Daily Stock Report',
        link: '/reporting/daily-stock-report',
        canView: [Role.posAdmin]
       },
       {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'Day By Day Product',
        link: '/reporting/daybaydayproductReport',
        canView: [Role.posAdmin]
       },
       {
        id: 73,
        icon: 'bi-cash-stack',
        text: 'Stock-Adjust-Report',
        link: '/reporting/stock-adjust-report',
        canView: [Role.posAdmin]

       }

      // {
      //   id: 73,
      //   icon: 'bi-cash-stack',
      //   text: 'Customer Invoice History',
      //   link: '/reporting/cstomerInvoiceHistory',
      //   canView: [Role.posAdmin]
      // },


    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },
  {
    id: 8,
    icon: 'bi-gear',
    text: 'Settings',
    children: [
      {
        id: 82,
        icon: 'bi-shield-check',
        text: 'Settings',
        link: '/settings/settings',
        canView: [Role.posAdmin]
      },
      {
        id: 81,
        icon: 'bi-person-gear',
        text: 'Users',
        link: '/users/userList',
        canView: [Role.posAdmin]
      },

      {
        id: 83,
        icon: 'bi-sliders',
        text: 'Create Account',
        link: '/users/signup',
        canView: [Role.posAdmin]
      },
      // {
      //   id: 84,
      //   icon: 'bi-percent',
      //   text: 'Tax Settings',
      //   link: '/settings/tax',
      //   canView: [Role.posAdmin]
      // }
    ],
    canView: [Role.posAdmin],
    isOpen: false,
    animationState: 'closed'
  },





  {
  id: 76,
  icon: 'bi-person-lines-fill',
  text: 'User Reports',
  children: [
    {
      id: 761,
      icon: 'bi-bag',
      text: 'Purchase',
      link: '/user-reports/purchase-by-user',
      canView: [Role.posAdmin]
    },
    {
      id: 762,
      icon: 'bi-cart-check',
      text: 'Sales',
      link: '/user-reports/sales-by-user',
      canView: [Role.posAdmin]
    },
    {
      id: 763,
      icon: 'bi-box-seam',
      text: 'Inventory',
      link: '/user-reports/inventory-by-user',
      canView: [Role.posAdmin]
    },
    {
      id: 764,
      icon: 'bi-upc-scan',
      text: 'Out of Stock',
      link: '/user-reports/out-of-stock',
      canView: [Role.posAdmin]
    }
  ],
  canView: [Role.posAdmin, Role.user],
  isOpen: false,
  animationState: 'closed'
}

];


