import { Injectable } from '@angular/core';
import { AuthService } from './auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  constructor(private authService: AuthService) {
    this.getUserId()
  }

  /**
   * Stores data in localStorage under the specified key
   * @param key The storage key
   * @param data The data to store
   */

 private userId;
 
  getUserId() {
    this.authService.getUserId()
  .subscribe({
    next:(id)=>{
      if(id){
        this.userId = id;
        
      
      }
    }
  });
  }

  storeData(key: string, data: any): void {
    key =this.createKeyWithUserId(key)
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error storing data in localStorage:', error);
    }
  }

  /**
   * Retrieves data from localStorage for the specified key
   * @param key The storage key
   * @returns The stored data or null if not found or invalid
   */
  getData(key: string): any | null {
    key =this.createKeyWithUserId(key)
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) as any : null;
    } catch (error) {
      console.error('Error retrieving data from localStorage:', error);
      return null;
    }
  }

  /**
   * Filters stored array data based on a predicate function
   * @param key The storage key
   * @param predicate The filter function
   * @returns Filtered array or empty array if data is invalid/not found
   */
  filterData(key: string, predicate: (item: any) => boolean): any[] {
      key =this.createKeyWithUserId(key)
    const data = this.getData(key);
    if (Array.isArray(data)) {
      return data.filter(predicate);
    }
    return [];
  }

  /**
   * Updates a specific item in an array stored in localStorage
   * @param key The storage key
   * @param identifier A function to identify the item to update
   * @param updatedItem The updated item data
   */
  updateItem(key: string, identifier: (item: any) => boolean, updatedItem: any): void {
      key =this.createKeyWithUserId(key)
    const data = this.getData(key);
    if (Array.isArray(data)) {
      const updatedData = data.map(item => identifier(item) ? updatedItem : item);
      this.storeData(key, updatedData as any);
    }
  }

  /**
   * Removes an item from an array in localStorage
   * @param key The storage key
   * @param identifier A function to identify the item to remove
   */
  removeItem(key: string, identifier: (item: any) => boolean): void {
      key =this.createKeyWithUserId(key)
    const data = this.getData(key);
    if (Array.isArray(data)) {
      const updatedData = data.filter(item => !identifier(item));
      this.storeData(key, updatedData as any);
    }
  }

  /**
   * Clears specific key from localStorage
   * @param key The storage key to remove
   */
  clearData(key: string): void {
      key =this.createKeyWithUserId(key)
    localStorage.removeItem(key);
  }

  /**
   * Clears all localStorage data
   */
  clearAll(): void {
    localStorage.clear();
  }

  createKeyWithUserId(baseKey: string): string {
    if(!this.userId) this.getUserId()
    return `${baseKey}_${this.userId}`;
  }
}