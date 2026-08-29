export const ProductColumns = [
    { order: 1, header: 'Product Urdu Name', field: 'ProductsNameurdu', searchable: true, width: '10%' },
    { order: 1, header: 'Product Name', field: 'name', searchable: true, width: '10%' },
    { order: 2, header: 'Product Id', field: 'productId', searchable: true, width: '10%' },
    { order: 3, header: 'Package Type', field: 'packType', searchable: true, width: '10%' },
    { order: 4, header: 'Unit Per Pack', field: 'unitPerpack', searchable: false, width: '10%' },
    { order: 5, header: 'Brand', field: 'brand', searchable: true, width: '10%' },
    { order: 6, header: 'Category ', field: 'categoryName', searchable: true, width: '10%' },
    { order: 7, header: 'Barcode', field: 'barcode', searchable: true, width: '10%' },
    // { order: 7, header: 'Cross Sign', field: 'crossSign', searchable: false, width: '10%' },
    { order: 8, header: 'Unit', field: 'unit', searchable: true, width: '10%' },
    { order: 9, header: 'Description', field: 'description', searchable: false, width: '10%' },
    { order: 10, header: 'Variation', field: 'variation', searchable: true, width: '10%' },
    
    { order: 11, header: 'status', field: 'status', searchable: true, width: '10%' },

];

export const StockCoulumns = [
    { order: 1, header: 'Product Urdu Name', field: 'ProductsNameurdu', searchable: true, width: '10%' },
    { order: 1, header: 'Product Name', field: 'productName', searchable: true },
    { order: 2, header: 'Product Id', field: 'productCode', searchable: true },
    // { order: 3, header: 'Stock No', field: 'stockNo', searchable: true },
    { order: 4, header: 'Purchased Stock', field: 'purchasedStock', searchable: false },
    { order: 5, header: 'Available Stock', field: 'totalStock', searchable: false },
    { order: 6, header: 'Purchase Price', field: 'unitPrice', searchable: false },
    { order: 7, header: 'Sale Price', field: 'salePrice', searchable: false },
    { order: 8, header: 'Total Price', field: 'totalPrice', searchable: false },
    { order: 9, header: 'Package Type', field: 'packType', searchable: false },
    { order: 10, header: 'Total Packages', field: 'packQuantity', searchable: false },
    // { order: 11, header: 'Unit Per Pack', field: 'unitPerpack', searchable: false },
    // { order: 12, header: 'Description', field: 'description', searchable: false },
  { order: 15, header: 'stockBarCode', field: 'stockBarCode', searchable: false },
];

export const InventoryCoulumns = [
    { order: 1, header: 'Product Urdu Name', field: 'ProductsNameurdu', searchable: true,},  
    { order: 1, header: 'Product Id', field: 'productId', searchable: true },

    { order: 2, header: 'Product Name', field: 'productName', searchable: true },

    //     {
    //     order: 3,
    //     header: 'Product Urdu Name',
    //     field: 'ProductsNameurdu',
    //     type: 'rowFormat',
    //     format: (row: any) =>
    //         row.productRef && row.productRef.length > 0
    //             ? row.productRef[0].ProductsNameurdu || ''
    //             : row.ProductsNameurdu || ''
    // },
    {
        order: 4,
        header: 'Name',
        field: 'name',
        type: 'rowFormat',
        format: (row: any) =>
            row.productRef && row.productRef.length > 0
                ? row.productRef[0].name || ''
                : row.name || '',searchable: true
    },
    { order: 5, header: 'Batch No', field: 'batchNumber', searchable: true },
    { order: 6, header: 'Purchased Price', field: 'unitPrice', searchable: false },
    { order: 7, header: 'Discount', field: 'discount', searchable: false },
    { order: 8, header: 'Available Stock', field: 'totalInventory', searchable: false },
    { order: 9, header: 'Stock No', field: 'inventoryNo', searchable: false },
    { order: 10, header: 'Sale Price', field: 'salePrice', searchable: false },
    {
        order: 11,
        header: 'Barcode',
        field: 'barcode',
        searchable: true,
        type: 'rowFormat',
        format: (row: any) => row.productRef && row.productRef.length > 0 ? row.productRef[0].barcode : row.barcode
    },
    {
        order: 12, header: 'Total Price', field: 'totalPrice', searchable: false,
        format: (row: any) => {
            const totalPrice = row.totalInventory * row.unitPrice * (1 - row.discount / 100);
            return parseFloat(totalPrice.toFixed(2));
        }, type: 'rowFormat'
    },

    { order: 15, header: 'stockBarCode', field: 'stockBarCode', searchable: false },
    { order: 16, header: 'Expiry Date', field: 'expiryDate', type: 'date', searchable: false },
          {
        order: 4,
        header: 'Branch',
        field: 'user',
        searchable: true,
        type: 'rowFormat',
        format: (row: any) => {
            if (row.user === '6903399d36c9d4161f3138e1') return 'IBGS';
            if (row.user === '6979e305da5ed118ab9fb0d9') return 'IB_Traders';
            if (row.user === '6974988efbe21cf122fc1d2c') return 'Ilahi Baksh & Son`s';
            return row.user || '-';
        }
    },
];
export const StockReportColumns = [
    { order: 1, header: 'Product ID', field: 'productId', searchable: true },
    { order: 1, header: 'Product Urdu Name', field: 'ProductsNameurdu', searchable: true, width: '10%' },
    { order: 2, header: 'Product Name', field: 'productName', searchable: true },
    { order: 3, header: 'Total Inventory', field: 'totalInventory', searchable: false },
    { order: 4, header: 'Purchased', field: 'purchasedInventory', searchable: false },
    { order: 5, header: 'Sold', field: 'soldInventory', searchable: false },
    { order: 6, header: 'Avg. Unit Price', field: 'averageUnitPrice', searchable: false },
    { order: 7, header: 'Expiry Dates', field: 'expiryDates', type: 'date', searchable: false },
    { order: 8, header: 'Total Purchase Price', field: 'totalPurchasePrice', searchable: false },

    { order: 9, header: 'Sale Price', field: 'salePrice', searchable: false },
    { order: 10, header: 'Discount', field: 'discount', searchable: false },
    { order: 11, header: 'Batch Number', field: 'batchNumber', searchable: true },
];
export const StockFooter = [
    { order: 1, header: 'Total Stock', bindWith: 'productName' },
    { order: 2, header: '', field: 'totalStock', bindWith: 'totalStock' },
    { order: 3, header: '', field: 'purchasedStock', bindWith: 'purchasedStock' }
];

export const Employee = [
    { order: 1, header: 'Name', field: 'name', searchable: true },
    { order: 2, header: 'Phone', field: 'phone', searchable: true },
    { order: 3, header: 'Designation', field: 'designation', searchable: true },
    { order: 4, header: 'Salary', field: 'salary', searchable: false },
    { order: 5, header: 'Date', type: 'date', field: 'createdAt', searchable: false },
];


// export const PurchaseList = [
//     { order: 1, header: 'invoiceNo', field: 'invoiceNo', searchable: true },
//    { 
//         order: 2, 
//         header: 'Batch No', 
//         field: 'batchNumber', 
//         searchable: true,
//         type: 'rowFormat', 
//         format: (row: any) => {
//             return row.itemDetails && row.itemDetails.length > 0 
//                 ? row.itemDetails[0].batchNumber 
//                 : ''; 
//         }
//     },
//     { order: 3, header: 'Supplier Name', field: 'supplierName', searchable: true },
//      { order: 3, header: 'Products', field: 'itemDetails.productName', searchable: true, type: 'array',},
//     { order: 4, header: 'Purchase Date', field: 'purchaseDate', type: 'date', searchable: false },
//     { order: 5, header: 'Total products', field: 'totalProducts', searchable: false },
//     { order: 6, header: 'Sub Total', field: 'subTotal', searchable: false },
//     { order: 7, header: 'Total Discount', field: 'totalDiscount', searchable: false },
//     { order: 8, header: 'Delivery Charges', field: 'deliveryCharges', searchable: false },
//     { order: 9, header: 'Grand Total', field: 'totalAfterDiscount', searchable: false },
//     { order: 10, header: 'Paid Amount', field: 'paidAmount', searchable: false },
//     { order: 11, header: 'Due Amount', field: 'remainingAmount', searchable: false },

// ];
const formatAmount = (val: any) => {
    return val ? Number(parseFloat(val).toFixed(2)) : 0;
};
export const PurchaseList = [
    { order: 1, header: 'invoiceNo', field: 'invoiceNo', searchable: true },
    {
        order: 2,
        header: 'Batch No',
        field: 'batchNumber',
        searchable: true,
        type: 'rowFormat',
        format: (row: any) => {
            return row.itemDetails && row.itemDetails.length > 0
                ? row.itemDetails[0].batchNumber
                : '';
        }
    },
    { order: 3, header: 'Supplier Name', field: 'supplierName', searchable: true },
      {
        order: 4,
        header: 'Branch',
        field: 'user',
        searchable: true,
        type: 'rowFormat',
        format: (row: any) => {
            if (row.user === '6903399d36c9d4161f3138e1') return 'IBGS';
            if (row.user === '6979e305da5ed118ab9fb0d9') return 'IB_Traders';
            if (row.user === '6974988efbe21cf122fc1d2c') return 'Ilahi Baksh & Son`s';
            return row.user || '-';
        }
    },
    { order: 3, header: 'Products', field: 'itemDetails.productName', searchable: true, type: 'array', },
    { order: 4, header: 'Purchase Date', field: 'purchaseDate', type: 'date', searchable: false },
    { order: 5, header: 'Total products', field: 'totalProducts', searchable: false },
    { order: 6, header: 'Sub Total', field: 'subTotal', searchable: false, type: 'rowFormat', format: (row: any) => formatAmount(row.subTotal) },
    { order: 7, header: 'Total Discount', field: 'totalDiscount', searchable: false, type: 'rowFormat', format: (row: any) => formatAmount(row.totalDiscount) },
    { order: 8, header: 'Delivery Charges', field: 'deliveryCharges', searchable: false, type: 'rowFormat', format: (row: any) => formatAmount(row.deliveryCharges) },
    { order: 9, header: 'Grand Total', field: 'totalAfterDiscount', searchable: false, type: 'rowFormat', format: (row: any) => formatAmount(row.totalAfterDiscount) },
    { order: 10, header: 'Paid Amount', field: 'paidAmount', searchable: false, type: 'rowFormat', format: (row: any) => formatAmount(row.paidAmount) },
    { order: 11, header: 'Due Amount', field: 'remainingAmount', searchable: false, type: 'rowFormat', format: (row: any) => formatAmount(row.remainingAmount) },
];

export const PurchaseReturnList = [
    { order: 1, header: 'invoiceNo', field: 'invoiceNo', searchable: false },
    { order: 2, header: 'Supplier Name', field: 'supplierRef', searchable: false, type: 'format', format: (value) => value?.name || '-' },
    { order: 3, header: 'Return Date', field: 'createdAt', type: 'date', searchable: false },
    { order: 4, header: 'Total Return Quanitity', field: 'totalReturnQuantity', searchable: false },
    { order: 5, header: 'Total Return Amount', field: 'totalReturnPricing', searchable: false },
    { order: 6, header: 'Reason', field: 'reason', searchable: false, },
    {
        order: 7, header: 'Return Products', field: 'returnItems', searchable: false, type: 'format',
        format: (value) => value?.length || '-'
    }

];


export const SaleList = [
    { order: 1, header: 'Order No', field: 'orderNo', searchable: true },
    { order: 1, header: 'Sync Status', field: 'syncStatus', searchable: true },

    {
        order: 2,
        header: 'Customer Name',
        field: 'customerName',
        searchable: true,
        type: 'rowFormat',
        format: (row: any) => {
            return row.customerRef ? row.customerRef.name : '';
        }
    },

    // { order: 3, header: 'W.Customer Name', field: 'wCustomerName', searchable: true },
    {
        order: 4, header: 'Sub Total', field: 'subTotal', searchable: false, type: 'rowFormat',
        format: (row: any) => {
            const val = row.subTotal;
            return val ? parseFloat(val.toFixed(2)) : 0;
        }
    },
    { order: 5, header: 'Total Discount', field: 'totalDiscount', searchable: false },
    { order: 6, header: 'Previouse Payable', field: 'previousePayable', searchable: false },
    { order: 7, header: 'Grand Total', field: 'grandTotal', searchable: false },
    { order: 8, header: 'Received Amount', field: 'receivedAmount', searchable: false },
    { order: 9, header: 'Due Amount', field: 'remainingAmount', searchable: false },
    { order: 10, header: 'Sale Date', field: 'saleDate', type: 'date', searchable: false },
    { order: 11, header: 'Delivery Charges', field: 'deliveryCharges', searchable: false },
    { order: 12, header: 'Description', field: 'description', searchable: false },
    {
        order: 13, header: 'Product Profit', field: 'productProfit', searchable: false,
        format: (row: any) => {
            const totalProfit = row.saleDetail.reduce((accumulator, currentItem) => {
                return accumulator + currentItem.productProfit;
            }, 0);

            return parseFloat(totalProfit.toFixed(2));
        }, type: 'rowFormat'
    },

];

export const ReturnList = [
    { order: 1, header: 'Order No', field: 'orderNo', searchable: true },
    {
        order: 2, header: 'Customer Name', field: 'customerRef', searchable: false, type: 'format',
        format: (value) => value?.name || '-'
    },
    { order: 3, header: 'W.Customer Name', field: 'wCustomerName', searchable: false },
    { order: 4, header: 'Total Returned quantity', field: 'totalReturnQuantity', searchable: false },
    { order: 5, header: 'Total Returned Amount', field: 'totalReturnAmount', searchable: false },
    { order: 6, header: 'Return Date', field: 'createdAt', type: 'date', searchable: false },
    {
        order: 7, header: 'Total Returned Items', field: 'returnProducts', searchable: false, type: 'format',
        format: (value) => value?.length || '-'
    }
];

export const OnlineOrder = [
    { order: 1, header: 'Customer Name', field: 'customerName', searchable: true },
    { order: 2, header: 'Order Date', field: 'createdAt', type: 'date', searchable: false },
    { order: 3, header: 'Sub Total', field: 'subTotal', searchable: false },
    { order: 4, header: 'Total Discount', field: 'totalDiscount', searchable: false },
    { order: 5, header: 'Grand Total', field: 'grandTotal', searchable: false },
    { order: 6, header: 'Description', field: 'description', searchable: false },
    { order: 6, header: 'orderStatus', field: 'orderStatus', searchable: false },

];

export const OnlineOrderDone = [
    { order: 1, header: 'Customer Name', field: 'customerName', searchable: true },
    { order: 2, header: 'Order Date', field: 'createdAt', type: 'date', searchable: false },
    { order: 3, header: 'Sub Total', field: 'subTotal', searchable: false },
    { order: 4, header: 'Total Discount', field: 'totalDiscount', searchable: false },
    { order: 5, header: 'Grand Total', field: 'grandTotal', searchable: false },
    { order: 6, header: 'Description', field: 'description', searchable: false },
    { order: 6, header: 'orderStatus', field: 'orderStatus', searchable: false },
];


export const Customers = [
    // { header: 'Customer Id', field: 'readableId',searchable: false },
    { order: 1, header: 'Customer Name', field: 'name', searchable: true },
    { order: 2, header: 'Business Name', field: 'businessName', searchable: true },
    { order: 3, header: 'Phone', field: 'phone', searchable: true },
    { order: 4, header: 'Address', field: 'address', searchable: false },
    { order: 5, header: 'Address 1', field: 'address1', searchable: false },
    { order: 6, header: 'City', field: 'city', searchable: false },
    { order: 7, header: 'Email', field: 'email', searchable: true },
    { order: 8, header: 'Page Link', field: 'pageLink', searchable: false },
    { order: 9, header: 'Type', field: 'type', searchable: true },
    { order: 10, header: 'Opening Balance', field: 'openingBalance', searchable: false },
    { order: 11, header: 'Whatsapp', field: 'whatsapp', searchable: false },

    //  {
    //     order: 5,
    //     header: 'Online Account',
    //     field: 'userRef',
    //     searchable: false,
    //     type: 'format',
    //     format: (value) => value?.username || '---',
    // },
    // { 
    //   order: 12,
    //   header: 'Online Account', 
    //   field: 'userRef.username', 
    //   searchable: false,
    //   getter: (row: any) => row.userRef ? 'true' : ''
    // },
];

export const Suppliers = [
    { order: 1, header: 'Supplier Name', field: 'name', searchable: true },
    { order: 2, header: 'Phone', field: 'phone', searchable: true },
    { order: 3, header: 'Address', field: 'address', searchable: false },
    { order: 4, header: 'Address 1', field: 'address1', searchable: false },
    { order: 5, header: 'City', field: 'city', searchable: false },
    { order: 6, header: 'Email', field: 'email', searchable: true },
    { order: 7, header: 'Reffered By', field: 'refferedBy', searchable: false },
    { order: 8, header: 'Whatsapp', field: 'whatsapp' }
];

export const Tasks = [
    { order: 1, header: 'Title', field: 'title', searchable: true },
    { order: 2, header: 'Description', field: 'description', searchable: false },
    { order: 3, header: 'Date', field: 'Date', type: 'date', searchable: false }
];




export const Expense = [
    { order: 1, header: 'Name', field: 'name', searchable: true },
    { order: 2, header: 'Amount', field: 'amount', searchable: false },
    { order: 3, header: 'Expense By', field: 'expenseBy', searchable: true },
    { order: 4, header: 'Description', field: 'description', searchable: false },
    {
        order: 5,
        header: 'Category',
        field: 'expenseCategoryRef',
        searchable: true,
        type: 'format',
        format: (value) => value?.name || '-',
    },
    { order: 6, header: 'Date', field: 'date', type: 'date', searchable: false },
];

export const Shipping = [
    { order: 1, header: 'Tracking No', field: 'trackingNo', searchable: true },
    { order: 2, header: 'Customer Name', field: 'c_Name', searchable: true },
    { order: 3, header: 'Detail', field: 'detail', searchable: false },
    { order: 4, header: 'Shipping Company', field: 'shipingCompany', searchable: false },
    { order: 5, header: 'Estimated Charges', field: 'estimatedCharges', searchable: false },
    { order: 6, header: 'Invoice No', field: 'orderNo', searchable: true },
    { order: 7, header: 'Date', field: 'createdAt', type: 'date', searchable: false },
    // { order: 8, header: 'Edit', field: 'edit', type: 'edit', searchable: false },
    // { order: 9, header: 'Delete', field: 'delete', type: 'delete', searchable: false },
];

export const Patient = [
    { order: 1, header: 'Name', field: 'name', searchable: true },
    { order: 2, header: 'Payment', field: 'payment', searchable: false },
    { order: 3, header: 'Phone', field: 'phone', searchable: true },
    { order: 4, header: 'Description', field: 'description', searchable: false },
    { order: 5, header: 'Date', field: 'createdAt', type: 'date', searchable: false },
];
export const DailyCash = [
    { order: 1, header: 'Payer', field: 'entityType', searchable: true },
    { order: 2, header: 'Payer Name	', field: 'entityName', searchable: true },
    {
        header: 'Transaction Type',
        field: 'reason',
        searchable: false,

    },
    // { order: 2, header: 'Transaction against', field: 'entityId.name', searchable: true },
    { order: 3, header: 'Date', field: 'createdAt', searchable: false, type: 'date' },
    { header: 'Transaction_Date', field: 'transactionDate', type: 'date', searchable: false, },

    {
        order: 4, header: 'Amount due', field: 'debit', searchable: false,
        type: 'rowFormat',
        format: (row: any) => {
            const val = row.debit;
            return val ? parseFloat(val.toFixed(2)) : 0;
        }
    },
    {
        order: 5, header: 'Cash Received', field: 'credit', searchable: false, type: 'rowFormat',
        format: (row: any) => {
            const val = row.credit;
            return val ? parseFloat(val.toFixed(2)) : 0;
        }

    },
    {
        order: 6, header: 'Balance', field: 'balance', searchable: false, type: 'rowFormat',
        format: (row: any) => {
            const val = row.balance;
            return val ? parseFloat(val.toFixed(2)) : 0;
        }
    },
    // {
    //     header: 'Payment Method',
    //     field: 'paymentMethod',
    //     searchable: false,
    //     type:'format',
    //     format:(value) => value.accountTitle

    // },
];



export const AgingReport = [
    {
        order: 1,
        header: 'Customer Name',
        field: 'customer',
        searchable: true,
        type: 'format',
        format: (value) => value?.name || '-',
    },
    { order: 2, header: 'Debit Total', field: 'debitTotal', searchable: false },
    { order: 3, header: 'Credit Total', field: 'creditTotal', searchable: false },
    { order: 4, header: 'Balance', field: 'balance', searchable: false },
    { order: 5, header: 'Oldest Debit Date', field: 'oldestDebitDate', type: 'date', searchable: false },
];

export const CustomerLedger = [
    { order: 1, header: 'Customer Name', field: 'name', searchable: true },
    { order: 2, header: 'Phone', field: 'phone', searchable: true },
    { order: 3, header: 'Debit', field: 'amountPayable', searchable: false },
    { order: 4, header: 'Credit', field: 'amountAdvanced', searchable: false },
    {
        order: 5,
        header: 'Balance',
        field: 'balance',
        searchable: false,
        type: 'balance',
        // format: (row) => row.amountPayable - row.amountAdvanced,
    }
];

export const SupplierLedger = [
    { order: 1, header: 'Supplier Name', field: 'name', searchable: true },
    { order: 2, header: 'Amount Payable', field: 'amountPayable', searchable: false },
    { order: 3, header: 'Amount Advanced', field: 'amountAdvanced', searchable: false },
    { order: 4, header: 'Debit/Credit', field: 'debitCredit', searchable: false },
];

export const ProductProfit = [
    { order: 1, header: 'Product Urdu Name', field: 'ProductsNameurdu', searchable: true, width: '10%' },
    { order: 1, header: 'Product Name', field: 'productName', searchable: true },
    { order: 2, header: 'Total Quantity', field: 'totalQuantity', searchable: false },
    // {
    //     order: 3,
    //     header: 'Description',
    //     field: 'productDetails',
    //     searchable: false,
    //     type: 'format',
    //     format: (value) => value?.description || '-',
    // },
    // { order: 3, header: 'Description', field: 'productDetails.description', searchable: false },
    // { order: 3, header: 'Total Profit', field: 'totalProfit', searchable: false },

    {
        order: 6, header: 'Total Profit', field: 'totalProfit', searchable: false, type: 'rowFormat',
        format: (row: any) => formatAmount(row.totalProfit)
    },
    {
        order: 4, header: 'Average Profit Per Sale', field: 'avgProfitPerSale', searchable: false, type: 'rowFormat',
        format: (row: any) => formatAmount(row.avgProfitPerSale)
    },
    // { order: 4, header: 'View Details', field: 'viewDetails', type: 'button', searchable: false },
];

export const SalePurchaseReport = [
    { order: 1, header: 'Date', field: 'date', type: 'date', searchable: false },
    {
        order: 2,
        header: 'Total Purchase',
        field: 'purchase',
        searchable: false,
        type: 'format',
        format: (value) => value?.gross || '-',
    },
    {
        order: 3,
        header: 'Total Sale',
        field: 'sale',
        searchable: false,
        type: 'format',
        format: (value) => value?.gross || '-',
    },
    // { order: 4, header: 'Sale Gross', field: 'sale.gross', searchable: false },
    // { order: 5, header: 'Detail', field: 'detail', type: 'button', searchable: false },
];

export const MenuIds = {
    patient: 'patient',
    employee: 'employee',
    returnList: 'returnList',
    expense: 'expense',
    salePurchaseReport: 'salePurchaseReport',
    productProfit: 'productProfit',
    supplierLedger: 'supplierLedger',
    customerLedger: 'customerLedger',
    agingReport: 'agingReport',
    productList: 'productList',
    customers: 'customers',
    suppliers: 'suppliers',
    inventory: 'inventory',
    stockReport: 'inventory/stock-report',
    purchaseList: 'purchaseList',
    saleList: 'saleList',
    receivedComplaint: 'receivedComplaint',
    matchedComplaint: 'matchedComplaint',
    vendorApproval: 'vendorApproval',
    nccNotApproved: 'nccNotApproved',
    nccHistory: 'nccHistory',
    nccUnassigned: 'nccUnassigned',
    recentResolve: 'recentResolve',
    masterData: 'masterData',
    distributorFeedback: 'distributorFeedback',
    distributorHistory: 'distributorHistory',
    export: 'export',
    shipping: 'shipping',
    onlineOrder: 'onlineOrder',
    OnlineOrderDone: 'OnlineOrderDone',
    customerLedgerDetail: 'customerLedgerDetail',
    lowStock: 'lowStock',
    transactionList: 'transactionList',
    bankAccountList: 'bankAccountList',
    tasks: 'tasks',
    cashFlow: 'cashFlow',
    purchaseReturnList: 'purchaseReturnList',
    barcode: 'barcode',
    saleReport: 'saleReport',
}


export const lowStockColumns = [
    {
        header: 'Product Name',
        field: 'productName',
        searchable: true,

    },
    {
        header: 'Product ID',
        field: 'productCode',
        searchable: true,

    },
    {
        header: 'Category',
        field: 'category',
        searchable: false,

    },
    {
        header: 'Location',
        field: 'place',
        searchable: false,

    },
    // { 
    //     header: 'Stock No',
    //     field: 'stockNo',
    //     searchable: true,
    //     type: 'number',

    // },
    {
        header: 'Total Stock',
        field: 'totalInventory',
        searchable: false,
        type: 'number',

    },
    // { 
    //     header: 'Price/Piece',
    //     field: 'unitPrice',
    //     searchable: false,
    //     type: 'number',

    // },
    {
        header: 'Product Limit',
        field: 'productLimit',
        searchable: false,
        type: 'number',

    },
    {
        header: 'Shortage',
        field: 'shortageAmount',
        searchable: false,
        type: 'number',

    },

    // { 
    //     header: 'Case Type',
    //     field: 'packType',
    //     searchable: false,

    // },
    // { 
    //     header: 'Unit',
    //     field: 'unit',
    //     searchable: false,

    // },



];

export const TransactionColumns = [
    {
        header: 'Payer',
        field: 'entityType',
        searchable: true,

    },
    {
        header: 'Payer Name',
        field: 'entityName',
        searchable: true,

    },
    { header: 'Date', field: 'createdAt', type: 'date', searchable: false, },
    {
        header: 'Reference No',
        field: 'reasonReadableNo',
        searchable: false,

    },



    {
        header: 'Receivable',
        field: 'debit',
        searchable: false,
        type: 'number',
        className: 'text-danger font-medium',

    },
    {
        header: 'Received',
        field: 'credit',
        searchable: false,
        type: 'number',

        className: 'text-success font-medium',

    },
    {
        header: 'Transaction Type',
        field: 'reason',
        searchable: false,

    },
    {
        header: 'Payment Method',
        field: 'paymentMethod',
        searchable: false,
        type: 'format',
        format: (value) => value.accountTitle

    },
    // {
    //     header: 'Payment Made By',
    //     field: 'paymentMadeBy',
    //     searchable: false,


    // },

];

export const banckAccountColumns = [
    {
        header: 'Account Title',
        field: 'accountTitle',
        searchable: true,

    },
    {
        header: 'Account No',
        field: 'accountNo',
        searchable: true,

    },

    {
        header: 'Account Type',
        field: 'accountType',
        searchable: true,

    },
    {
        header: 'Account Owner',
        field: 'accountOwner',
        searchable: false,
        type: 'format',
        format: (value) => value || '-',

    },
    {
        header: 'Opening Balance',
        field: 'openingBalance',
        searchable: false,
        type: 'number',


    },
    {
        header: 'Branch Address',
        field: 'branchAddress',
        searchable: false,
        type: 'format',
        format: (value) => value || '-',

    },
    {
        header: 'Depositor',
        field: 'depositor',
        searchable: false,
        type: 'format',
        format: (value) => value || '-',

    },
    {
        header: 'Description',
        field: 'description',
        searchable: false,
        type: 'format',
        format: (value) => value || '-',

    },
    {
        header: 'Created Date',
        field: 'createdAt',
        searchable: false,
        type: 'date',

    }
];