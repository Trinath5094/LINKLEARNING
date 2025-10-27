import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  Firestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Resource, ResourceFormData, ChatMessageData } from './types';
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
  setDocumentNonBlocking,
} from '@/firebase';


// Add a new resource
export function addResource(
  db: Firestore,
  userId: string,
  data: ResourceFormData
) {
  const resourcesCollection = collection(db, 'users', userId, 'resources');
  // Do not await, let it run in the background
  addDoc(resourcesCollection, {
    ...data,
    userId,
    progress: 'Not Started',
    timeSpent: 0,
    createdAt: serverTimestamp(),
  });
}

// Update a resource
export function updateResource(
  db: Firestore,
  userId: string,
  resourceId: string,
  data: Partial<Resource>
) {
  const resourceDoc = doc(db, 'users', userId, 'resources', resourceId);
  return updateDocumentNonBlocking(resourceDoc, data);
}

// Delete a resource
export function deleteResource(
  db: Firestore,
  userId: string,
  resourceId: string
) {
  const resourceDoc = doc(db, 'users', userId, 'resources', resourceId);
  return deleteDocumentNonBlocking(resourceDoc);
}

// Save a chat message
export function saveChatMessage(
  db: Firestore,
  userId: string,
  data: ChatMessageData
) {
    const chatHistoryCollection = collection(db, 'users', userId, 'chatHistory');
    // Not awaiting this is fine, as we have a real-time listener
    return addDoc(chatHistoryCollection, {
        ...data,
        userId,
        createdAt: serverTimestamp(),
    });
}
