import { Component, OnInit } from '@angular/core';
import { NgbCalendar, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-new-sale-design',
  templateUrl: './new-sale-design.component.html',
  styleUrls: ['./new-sale-design.component.scss']
})
export class NewSaleDesignComponent implements OnInit {
  // Search inputs
  searchByName: string = '';
  searchById: string = '';

  // Search results for suggestions
  nameSearchResults: any[] = [];
  idSearchResults: any[] = [];

  // Available Products (simulated inventory)
  availableProducts: any[] = [
    { id: 101, name: 'Laptop Pro X', sku: 'SKU101', imageUrl: 'https://via.placeholder.com/40/007bff/ffffff?text=L1', stock: 50, unitPrice: 150000 },
    { id: 102, name: 'Wireless Mouse', sku: 'P-205', imageUrl: 'https://via.placeholder.com/40/28a745/ffffff?text=M1', stock: 200, unitPrice: 2500 },
    { id: 103, name: 'Mechanical Keyboard', sku: 'KB003', imageUrl: 'https://via.placeholder.com/40/ffc107/000000?text=K1', stock: 120, unitPrice: 8000 },
    { id: 104, name: '27-inch Monitor', sku: 'MONITOR-001', imageUrl: 'https://via.placeholder.com/40/dc3545/ffffff?text=M2', stock: 30, unitPrice: 45000 },
    { id: 105, name: 'USB-C Hub', sku: 'HUB-123', imageUrl: 'https://via.placeholder.com/40/6f42c1/ffffff?text=H1', stock: 180, unitPrice: 3000 },
    { id: 106, name: 'Gaming Laptop', sku: 'GL007', imageUrl: 'https://via.placeholder.com/40/007bff/ffffff?text=GL', stock: 15, unitPrice: 250000 },
    { id: 107, name: 'Ergonomic Mouse', sku: 'EM112', imageUrl: 'https://via.placeholder.com/40/28a745/ffffff?text=EM', stock: 90, unitPrice: 3500 },
    { id: 108, name: 'USB Keyboard', sku: 'UK223', imageUrl: 'https://via.placeholder.com/40/ffc107/000000?text=UK', stock: 150, unitPrice: 4000 },
  ];

  // Products currently in the sales order table
  saleProductItems: any[] = [];
  nextTempId: number = 1; // Used for unique IDs for new rows in the table

  // Payment Details
  saleDateModel: NgbDateStruct | null = null;
  paymentMethod: string = 'Choose...';
  receivedAmount: number = 0;
  deliveryCharges: number = 0;

  constructor(private calendar: NgbCalendar) { }

  ngOnInit(): void {
    this.saleDateModel = this.calendar.getToday();
    // We can start with one empty row if desired, or let users search first
    this.addEmptyProductRow();
  }

  // --- Product Row Management ---

  addProductToTable(product: any): void {
    // Hide search results immediately after selection
    this.nameSearchResults = [];
    this.idSearchResults = [];

    // Check if the product is already in the sale items
    const existingItem = this.saleProductItems.find(item => item.selectedProductId === product.id);

    if (existingItem) {
      existingItem.quantity++; // Increment quantity if already exists
      alert(`Quantity for ${product.name} increased to ${existingItem.quantity}.`);
    } else {
      // Find an empty row to fill, or add a new one
      let emptyRow = this.saleProductItems.find(item => item.selectedProductId === null);
      if (!emptyRow) {
        this.addEmptyProductRow(); // Add a new row if all are filled
        emptyRow = this.saleProductItems[this.saleProductItems.length - 1];
      }

      emptyRow.selectedProductId = product.id;
      emptyRow.name = product.name;
      emptyRow.imageUrl = product.imageUrl;
      emptyRow.stock = product.stock;
      emptyRow.price = product.unitPrice;
      emptyRow.quantity = 1;
      emptyRow.discountPercentage = 0;
      emptyRow.description = '';
    }
    this.clearSearch('name'); // Clear both search fields after adding
    this.clearSearch('id');
    this.calculateAllTotals();
  }

  addEmptyProductRow(): void {
    this.saleProductItems.push({
      tempId: this.nextTempId++,
      selectedProductId: null,
      name: 'No Product Selected',
      imageUrl: '',
      stock: 0,
      price: 0,
      quantity: 1,
      discountPercentage: 0,
      description: ''
    });
    this.calculateAllTotals();
  }

  removeProductRow(index: number): void {
    this.saleProductItems.splice(index, 1);
    this.calculateAllTotals();
  }

  // --- Search Logic with Suggestions ---

  onSearchInputChange(type: 'name' | 'id'): void {
    if (type === 'name') {
      const searchTerm = this.searchByName.toLowerCase().trim();
      if (searchTerm.length > 0) {
        this.nameSearchResults = this.availableProducts.filter(product =>
          product.name.toLowerCase().includes(searchTerm)
        ).slice(0, 5); // Limit to 5 suggestions
      } else {
        this.nameSearchResults = [];
      }
      this.idSearchResults = []; // Clear other search results
    } else { // type === 'id'
      const searchTerm = this.searchById.toLowerCase().trim();
      if (searchTerm.length > 0) {
        this.idSearchResults = this.availableProducts.filter(product =>
          (product.sku && product.sku.toLowerCase().includes(searchTerm)) ||
          (product.id && product.id.toString().includes(searchTerm))
        ).slice(0, 5); // Limit to 5 suggestions
      } else {
        this.idSearchResults = [];
      }
      this.nameSearchResults = []; // Clear other search results
    }
  }

  selectSuggestedProduct(product: any): void {
    this.addProductToTable(product);
    this.clearSearch('name'); // Clear both search fields
    this.clearSearch('id');
  }

  selectFirstSuggestedProduct(type: 'name' | 'id'): void {
    if (type === 'name' && this.nameSearchResults.length > 0) {
      this.selectSuggestedProduct(this.nameSearchResults[0]);
    } else if (type === 'id' && this.idSearchResults.length > 0) {
      this.selectSuggestedProduct(this.idSearchResults[0]);
    } else {
      // If no suggestions, or if just using the explicit search button
      if (type === 'name' && this.searchByName.length > 0) {
        this.searchAndAddProductByName();
      } else if (type === 'id' && this.searchById.length > 0) {
        this.searchAndAddProductById();
      }
    }
  }

  clearSearch(type: 'name' | 'id'): void {
    if (type === 'name') {
      this.searchByName = '';
      this.nameSearchResults = [];
    } else {
      this.searchById = '';
      this.idSearchResults = [];
    }
  }

  // --- Original explicit search (kept for button click) ---
  searchAndAddProductByName(): void {
    if (!this.searchByName) {
      alert('Please enter a product name to search.');
      return;
    }
    const searchTerm = this.searchByName.toLowerCase();
    const foundProduct = this.availableProducts.find(p => p.name.toLowerCase().includes(searchTerm));

    if (foundProduct) {
      this.addProductToTable(foundProduct);
      this.clearSearch('name');
    } else {
      alert(`Product with name "${this.searchByName}" not found.`);
    }
  }

  searchAndAddProductById(): void {
    if (!this.searchById) {
      alert('Please enter a product ID (SKU) to search.');
      return;
    }
    const searchTerm = this.searchById.toLowerCase();
    const foundProduct = this.availableProducts.find(p =>
      p.id === parseInt(searchTerm, 10) || (p.sku && p.sku.toLowerCase().includes(searchTerm))
    );

    if (foundProduct) {
      this.addProductToTable(foundProduct);
      this.clearSearch('id');
    } else {
      alert(`Product with ID/SKU "${this.searchById}" not found.`);
    }
  }

  simulateScan(): void {
    const scannedProductId = 102; // Example: Barcode/QR code resolves to this ID
    const product = this.availableProducts.find(p => p.id === scannedProductId);
    if (product) {
      this.addProductToTable(product);
      alert(`Product ${product.name} added/quantity increased via scanner.`);
    } else {
      alert('Simulated scanned product not found.');
    }
  }

  // --- Calculations ---

  getProductTotal(item: any): number {
    if (!item.selectedProductId) return 0;
    const rawTotal = item.price * item.quantity;
    const discountAmount = rawTotal * (item.discountPercentage / 100);
    return rawTotal - discountAmount;
  }

  getSubtotal(): number {
    return this.saleProductItems.reduce((sum, item) => sum + (item.selectedProductId ? (item.price * item.quantity) : 0), 0);
  }

  getTotalDiscount(): number {
    return this.saleProductItems.reduce((sum, item) => {
      if (!item.selectedProductId) return sum;
      const rawTotal = item.price * item.quantity;
      return sum + (rawTotal * (item.discountPercentage / 100));
    }, 0);
  }

  getGrandTotal(): number {
    return this.getSubtotal() - this.getTotalDiscount() + this.deliveryCharges;
  }

  getOutstandingBalance(): number {
    return this.getGrandTotal() - this.receivedAmount;
  }

  getRemainingBalance(): number {
    return Math.max(0, this.getGrandTotal() - this.receivedAmount);
  }

  calculateAllTotals(): void {
    // This method is called by (ngModelChange) to re-evaluate getters
    // and ensures change detection is triggered after modifying item properties
  }

  // --- Form Actions ---

  generateInvoice(): void {
    if (this.saleProductItems.filter(item => item.selectedProductId !== null).length === 0) {
      alert('Please add at least one product to generate an invoice.');
      return;
    }
    console.log('Generating Invoice (without image):', {
      products: this.saleProductItems.filter(item => item.selectedProductId !== null),
      saleDate: this.saleDateModel,
      paymentMethod: this.paymentMethod,
      receivedAmount: this.receivedAmount,
      deliveryCharges: this.deliveryCharges,
      grandTotal: this.getGrandTotal()
    });
    alert('Invoice Generated!');
  }

  generateInvoiceWithImage(): void {
    if (this.saleProductItems.filter(item => item.selectedProductId !== null).length === 0) {
      alert('Please add at least one product to generate an invoice.');
      return;
    }
    console.log('Generating Invoice (with image):', {
      products: this.saleProductItems.filter(item => item.selectedProductId !== null),
      saleDate: this.saleDateModel,
      paymentMethod: this.paymentMethod,
      receivedAmount: this.receivedAmount,
      deliveryCharges: this.deliveryCharges,
      grandTotal: this.getGrandTotal()
    });
    alert('Invoice Generated with Image!');
  }
}