import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { WixDataItem } from "./types";

export interface PaginationOptions {
  limit?: number;
  skip?: number;
}

export interface RefFieldMeta {
  totalCount: number;
  returnedCount: number;
  hasMore: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  hasNext: boolean;
  currentPage: number;
  pageSize: number;
  nextSkip: number | null;
}

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (obj instanceof Date) {
    return obj.toISOString() as unknown as T;
  }
  if (obj !== null && typeof obj === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (value !== undefined) {
        cleaned[key] = stripUndefined(value);
      }
    }
    return cleaned as T;
  }
  return obj;
}

export class BaseCrudService {
  static async create<T extends WixDataItem>(
    collectionId: string,
    itemData: Partial<T> | Record<string, unknown>,
    _multiReferences?: Record<string, any>
  ): Promise<T> {
    try {
      const id =
        typeof itemData._id === "string" && itemData._id.trim().length > 0
          ? itemData._id
          : crypto.randomUUID();
      const now = new Date().toISOString();
      const payload = stripUndefined({
        ...itemData,
        _id: id,
        _createdDate: (itemData as any)._createdDate || now,
        _updatedDate: now,
      });

      await setDoc(doc(db, collectionId, id), payload as Record<string, unknown>);
      return payload as T;
    } catch (error) {
      console.error(`Error creating ${collectionId}:`, error);
      throw new Error(
        error instanceof Error ? error.message : `Failed to create ${collectionId}`
      );
    }
  }

  static async getAll<T extends WixDataItem>(
    collectionId: string,
    _includeRefs?: { singleRef?: string[]; multiRef?: string[] } | string[],
    pagination?: PaginationOptions
  ): Promise<PaginatedResult<T>> {
    try {
      const limit = Math.min(pagination?.limit ?? 1000, 1000);
      const skip = pagination?.skip ?? 0;

      const snapshot = await getDocs(collection(db, collectionId));
      const allItems: T[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          ...data,
          _id: data._id || docSnap.id,
        } as T;
      });

      const pagedItems = allItems.slice(skip, skip + limit);
      const hasNext = skip + limit < allItems.length;

      return {
        items: pagedItems,
        totalCount: allItems.length,
        hasNext,
        currentPage: Math.floor(skip / limit),
        pageSize: limit,
        nextSkip: hasNext ? skip + limit : null,
      };
    } catch (error) {
      console.error(`Error fetching ${collectionId}s:`, error);
      throw new Error(
        error instanceof Error ? error.message : `Failed to fetch ${collectionId}s`
      );
    }
  }

  static async getById<T extends WixDataItem>(
    collectionId: string,
    itemId: string,
    _includeRefs?: { singleRef?: string[]; multiRef?: string[] } | string[]
  ): Promise<T | null> {
    try {
      const docRef = doc(db, collectionId, itemId);
      const snap = await getDoc(docRef);
      if (!snap.exists()) return null;
      const data = snap.data();
      return {
        ...data,
        _id: data._id || snap.id,
      } as T;
    } catch (error) {
      console.error(`Error fetching ${collectionId} by ID:`, error);
      throw new Error(
        error instanceof Error ? error.message : `Failed to fetch ${collectionId}`
      );
    }
  }

  static async update<T extends WixDataItem>(
    collectionId: string,
    itemData: T
  ): Promise<T> {
    try {
      if (!itemData._id) {
        throw new Error(`${collectionId} ID is required for update`);
      }

      const payload = stripUndefined({
        ...itemData,
        _updatedDate: new Date().toISOString(),
      });

      await setDoc(
        doc(db, collectionId, itemData._id),
        payload as Record<string, unknown>,
        { merge: true }
      );
      return payload as T;
    } catch (error) {
      console.error(`Error updating ${collectionId}:`, error);
      throw new Error(
        error instanceof Error ? error.message : `Failed to update ${collectionId}`
      );
    }
  }

  static async delete<T extends WixDataItem>(
    collectionId: string,
    itemId: string
  ): Promise<T> {
    try {
      if (!itemId) {
        throw new Error(`${collectionId} ID is required for deletion`);
      }

      const existing = await this.getById<T>(collectionId, itemId);
      await deleteDoc(doc(db, collectionId, itemId));
      return (existing || { _id: itemId }) as T;
    } catch (error) {
      console.error(`Error deleting ${collectionId}:`, error);
      throw new Error(
        error instanceof Error ? error.message : `Failed to delete ${collectionId}`
      );
    }
  }

  static async addReferences(
    _collectionId: string,
    _itemId: string,
    _references: Record<string, string[]>
  ): Promise<void> {}

  static async removeReferences(
    _collectionId: string,
    _itemId: string,
    _references: Record<string, string[]>
  ): Promise<void> {}
}
