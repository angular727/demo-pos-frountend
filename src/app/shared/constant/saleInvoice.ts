interface Customer {  
    name: string;
    phone: string;
    address: string;
  
  }
  interface Items {
    productName: string;
    description: string;
    saleQuantity: number;
    salePrice: number;
    discount: number;
    totalPrice: number;
  }
  export interface Invoice {
    orderNo: string;
    saleDate: Date;
    customerRef: Customer;
    saleDetail: Items[];
    subTotal: number;
    deliveryCharges: number;
    totalAfterDiscount: number;
    outstandingBalance: number;
    grandTotal: number;
    receivedAmount: number;
    remainingAmount: number;
  }