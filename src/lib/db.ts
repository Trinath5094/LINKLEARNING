import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Resource, ResourceFormData } from './types';

const RESOURCES_COLLECTION = 'resources';

// Get all resources for a user with real-time updates
export function getResources(
  userId: string,
  callback: (resources: Resource[]) => void
) {
  const resourcesCollection = collection(db, RESOURCES_COLLECTION);
  const q = query(
    resourcesCollection,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const resources: Resource[] = [];
    querySnapshot.forEach((doc) => {
      resources.push({ id: doc.id, ...doc.data() } as Resource);
    });
    callback(resources);
  });

  return unsubscribe;
}

// Add a new resource
export async function addResource(userId: string, data: ResourceFormData) {
  const resourcesCollection = collection(db, RESOURCES_COLLECTION);
  await addDoc(resourcesCollection, {
    ...data,
    userId,
    progress: 'Not Started',
    timeSpent: 0,
    createdAt: serverTimestamp(),
  });
}

// Update a resource
export async function updateResource(
  resourceId: string,
  data: Partial<Resource>
) {
  const resourceDoc = doc(db, RESOURCES_COLLECTION, resourceId);
  await updateDoc(resourceDoc, data);
}

// Delete a resource
export async function deleteResource(resourceId: string) {
  const resourceDoc = doc(db, RESOURCES_COLLECTION, resourceId);
  await deleteDoc(resourceDoc);
}
