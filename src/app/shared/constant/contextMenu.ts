


import { TriggerNames } from "./popupTriggers"
import { MenuIds } from "./columns"
import { Role } from "./roles"




export const ContextMenus = {


                
        [MenuIds.receivedComplaint]: [{ 
                    label: 'Detail', 
                    menu: MenuIds.receivedComplaint,
                    triggerName: TriggerNames.detail,
                    access:[Role.posAdmin,]
                  },
               
                ],


          [MenuIds.productList]: [{ 
                  label: 'Detail', 
                  menu: MenuIds.productList,
                  triggerName: TriggerNames.productDetail,
                  access:[Role.posAdmin,]
                },
                { 
                  label: 'Edit', 
                  menu: MenuIds.productList,
                  triggerName: TriggerNames.addProduct,
                  access:[Role.posAdmin,]
                },
                // { 
                //   label: 'Barcode', 
                //   menu: MenuIds.barcode,
                //   triggerName: TriggerNames.barcode,
                //   access:[Role.posAdmin,]
                // },
                // { 
                //   label: 'Delete', 
                //   menu: MenuIds.productList,
                 
                //   access:[Role.posAdmin,]
                // }
              ],

       [MenuIds.inventory]: [{ 
                label: 'Detail', 
                menu: MenuIds.inventory,
                triggerName: TriggerNames.stockDetail,
                access:[Role.posAdmin,]
              },
              { 
                label: 'Stock Shift', 
                menu: MenuIds.inventory,
                triggerName: TriggerNames.stockShift,
                access:[Role.posAdmin,]
              },
              { 
                label: 'Adjust Stock', 
                menu: MenuIds.inventory,
                triggerName: TriggerNames.stockAdjust,
                access:[Role.posAdmin,]
              },
              // { 
              //   label: 'Delete', 
              //   menu: MenuIds.inventory,
              //   access:[Role.posAdmin,]
              // },
            ],
        [MenuIds.customers]: [{ 
              label: 'Detail', 
              menu: MenuIds.customers,
              triggerName: TriggerNames.customerDetail,
              access:[Role.posAdmin,]
            },
            { 
              label: 'Edit', 
              menu: MenuIds.customers, 
              triggerName: TriggerNames.addCustomer,
              access: [Role.posAdmin]
            },
          //  { 
          //     label: 'Online Account', 
          //     menu: MenuIds.customers, 
          //     triggerName: TriggerNames.onlineAccount,
          //     access: [Role.posAdmin]
          //   }
            
          ],
        [MenuIds.lowStock]: [{ 
            label: 'Detail', 
            menu: MenuIds.lowStock,
            triggerName: TriggerNames.stockDetail,
            access:[Role.posAdmin,]
          },
        ],
        [MenuIds.customerLedger]: [{ 
          label: 'Detail Ledger', 
          menu: MenuIds.customerLedger,
          triggerName: TriggerNames.customerLedger,
          access:[Role.posAdmin,]
        },
        { 
          label: 'Payment Ledger', 
          menu: MenuIds.customerLedger,
          triggerName: TriggerNames.paymentLedger,
          access:[Role.posAdmin,]
        },
      ],

      [MenuIds.onlineOrder]: [{ 
        label: 'Edit', 
        menu: MenuIds.onlineOrder,
        route: (['sale/new-sale']), 
        access: [Role.posAdmin]
      },
      
    ],
      [MenuIds.purchaseList]: [
    
        { 
          label: 'Detail', 
          menu: MenuIds.purchaseList, 
          triggerName: TriggerNames.purchaseDetail,
          access: [Role.posAdmin]
        },
        { 
        label: 'Edit', 
        menu: MenuIds.purchaseList,
        route: (['sale/new-purchase']), 
        access: [Role.posAdmin]
      },
      { 
        label: 'View Invoice', 
        menu: MenuIds.purchaseList,
        route: (['sale/new-purchase']), 
        access: [Role.posAdmin]
      },
      { 
        label: 'Delete', 
        menu: MenuIds.purchaseList,
       
        access: [Role.posAdmin]
      },
    ],
    [MenuIds.saleList]: [{ 
      label: 'Edit', 
      menu: MenuIds.saleList,
      route: (['sale/new-sale']), 
      access: [Role.posAdmin,Role.user]
    },
    // { 
    //   label: 'View Invoice', 
    //   menu: MenuIds.saleList,
    //   route: (['sale/new-sale']), 
    //   access: [Role.posAdmin]
    // }
        { 
      label: 'View Invoice', 
      menu: MenuIds.saleList,
       triggerName: TriggerNames.urduinvoiceview,
        access: [Role.posAdmin,Role.user]
    }
  ],
    [MenuIds.suppliers]: [{ 
        label: 'Edit', 
        menu: MenuIds.suppliers, 
        triggerName: TriggerNames.addSupplier,
        access: [Role.posAdmin,]
      }],
   [MenuIds.shipping]: [{ 
        label: 'Edit', 
        menu: MenuIds.shipping, 
        triggerName: TriggerNames.addShipping,
        access: [Role.posAdmin]
      }],
   [MenuIds.expense]: [{ 
        label: 'Edit', 
        menu: MenuIds.expense, 
        triggerName: TriggerNames.addExpense,
        access: [Role.posAdmin]
      }],
      [MenuIds.tasks]: [{ 
        label: 'Edit', 
        menu: MenuIds.tasks, 
        triggerName: TriggerNames.addTask,
        access: [Role.posAdmin]
      }],
      [MenuIds.salePurchaseReport]: [{ 
        label: 'Detail', 
        menu: MenuIds.salePurchaseReport, 
        triggerName: TriggerNames.salePurchaseDetail,
        access: [Role.posAdmin]
      }],
      [MenuIds.bankAccountList]: [{ 
        label: 'Edit', 
        menu: MenuIds.bankAccountList, 
        triggerName: TriggerNames.addAccount,
        access: [Role.posAdmin]
      }],
      [MenuIds.productProfit]: [{ 
        label: 'Detail', 
        menu: MenuIds.productProfit, 
        // triggerName: TriggerNames.addAccount,
        access: [Role.posAdmin]
      }],

      [MenuIds.cashFlow]: [{ 
        label: 'Detail', 
        menu: MenuIds.cashFlow, 
        // triggerName: TriggerNames.addAccount,
        access: [Role.posAdmin]
      },
      { 
        label: 'Edit', 
        menu: MenuIds.cashFlow, 
        triggerName: TriggerNames.editTransaction,
        access: [Role.posAdmin]
      }
    
    ],
      [MenuIds.patient]: [{ 
        label: 'Edit', 
        menu: MenuIds.patient, 
        triggerName: TriggerNames.addPatient,
        access: [Role.posAdmin]
      }],
      [MenuIds.employee]: [{ 
        label: 'Edit', 
        menu: MenuIds.employee, 
        triggerName: TriggerNames.addEmployee,
        access: [Role.posAdmin]
      }],
      
                
       
    }


