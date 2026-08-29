import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FbService {
  constructor(private firestore: AngularFirestore) {}

  // 🔹 ✅ Add Data to Firestore
  addData(collectionName: string, data: any): Promise<any> {
    return this.firestore.collection(collectionName).add(data);
  }

  updateData(collectionName: string, docId: string, data: any): Promise<void> {
    return this.firestore.collection(collectionName).doc(docId).update(data);
  }

  // 🔹 ✅ Get Single Document from Firestore
  getDataById(collectionName: string, docId: string): Observable<any> {
    return this.firestore.collection(collectionName).doc(docId).valueChanges();
  }

  // 🔹 ✅ Get All Documents from Firestore
  getAllData(collectionName: string): Observable<any[]> {
    return this.firestore.collection(collectionName).valueChanges({ idField: 'id' });
  }

  // 🔹 ✅ Delete Document from Firestore
  deleteData(collectionName: string, docId: string): Promise<void> {
    return this.firestore.collection(collectionName).doc(docId).delete();
  }

  // 🔹 ✅ Get Paginated Data from Firestore
  getPaginatedData(collectionName: string, limit: number = 100): Observable<any[]> {
    return this.firestore.collection(collectionName, ref =>
      ref.orderBy('createdAt', 'desc').limit(limit)
    ).valueChanges({ idField: 'id' });
  }
  

  // 🔹 ✅ Get Data by Key-Value Pair
  // getByKeyValue(collectionName: string, key: string, value: any): Observable<any[]> {
  //   return this.firestore.collection(collectionName, ref => ref.where(key, '==', value))
  //     .valueChanges({ idField: 'id' });
  // }
  getProductsByCategory(collectionName: string, categoryId: string): Observable<any[]> {
    return this.firestore.collection(collectionName, ref =>
      ref.where('categoryRef', 'array-contains', categoryId)
    ).valueChanges({ idField: 'id' });
  }

  getDataByUserId(collectionName: string, userId: string): Observable<any[]> {
    return this.firestore.collection(collectionName, ref =>
      ref.where('userId', '==', userId)
    ).valueChanges({ idField: 'id' });
  }
  // getDataByName(collectionName: string, name: string): Observable<any[]> {
  //   return this.firestore.collection(collectionName, ref =>
  //     ref.where('name', '==', name)
  //   ).valueChanges({ idField: 'id' });
  // }
  


  // generic-service.service.ts mein add karein
getReviewsByProductId(collectionName: string, productId: string): Observable<any[]> {
  return this.firestore.collection(collectionName, ref =>
    ref.where('productId', '==', productId).orderBy('createdAt', 'desc')
  ).valueChanges({ idField: 'id' });
}
  


}
