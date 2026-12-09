import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, storage } from './firebase';

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function uploadImage(file, folder, maxMegabytes = 5) {
  if (!file || !imageTypes.has(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.');
  }
  if (file.size > maxMegabytes * 1024 * 1024) {
    throw new Error(`Image must be ${maxMegabytes} MB or smaller.`);
  }
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in before uploading an image.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-100);
  const imageRef = ref(storage, `${folder}/${user.uid}/${Date.now()}-${safeName}`);
  const result = await uploadBytes(imageRef, file, { contentType: file.type });
  return getDownloadURL(result.ref);
}
