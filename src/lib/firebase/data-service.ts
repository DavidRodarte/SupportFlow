'use client';
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  Firestore,
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import { addDocumentNonBlocking } from '@/firebase';
import type { User } from '@/lib/types';
import type { newTicketSchema } from '@/lib/schemas';
import type { z } from 'zod';

type NewTicketFormValues = z.infer<typeof newTicketSchema>;

// Upload a file to Cloud Storage and return the URL
async function uploadAttachment(
  storage: any,
  file: File,
  ticketId: string
): Promise<string> {
  const storageRef = ref(storage, `tickets/${ticketId}/${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

// Create a new ticket document in Firestore
export async function createTicket(
  firestore: Firestore,
  user: User,
  data: NewTicketFormValues,
  attachments: File[]
): Promise<string> {
  const storage = getStorage();
  const ticketsRef = collection(firestore, 'tickets');

  // Create a temporary document to get an ID
  const tempTicketRef = doc(ticketsRef);
  const ticketId = tempTicketRef.id;

  const attachmentUrls = await Promise.all(
    attachments.map((file) => uploadAttachment(storage, file, ticketId))
  );

  const newTicket = {
    ...data,
    creatorId: user.id,
    assigneeId: null,
    status: 'New',
    attachmentUrls,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // Use the non-blocking addDoc, but we need the ID so we use setDoc on the temp ref.
  // We can't use setDocumentNonBlocking directly as we need the ID for the toast.
  await addDoc(ticketsRef, newTicket);
  
  return ticketId;
}
