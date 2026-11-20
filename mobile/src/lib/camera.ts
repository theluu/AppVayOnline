import * as ImagePicker from 'expo-image-picker';

export type Photo = { uri: string; base64?: string | null; mimeType?: string | null };

/** Chụp ảnh bằng camera; trên simulator (không có camera) sẽ mở thư viện ảnh. */
export async function capturePhoto(opts: { front?: boolean; base64?: boolean } = {}): Promise<Photo | null> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.6,
    base64: !!opts.base64,
    cameraType: opts.front ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
  };
  let result: ImagePicker.ImagePickerResult;
  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('camera-denied');
    result = await ImagePicker.launchCameraAsync(options);
  } catch (e) {
    if ((e as Error).message === 'camera-denied') throw e;
    result = await ImagePicker.launchImageLibraryAsync(options);
  }
  if (result.canceled || !result.assets?.length) return null;
  const a = result.assets[0];
  return { uri: a.uri, base64: a.base64, mimeType: a.mimeType };
}

export async function pickImage(): Promise<Photo | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  if (result.canceled || !result.assets?.length) return null;
  const a = result.assets[0];
  return { uri: a.uri, mimeType: a.mimeType };
}

export function filePart(p: Photo, name: string) {
  return { uri: p.uri, name, type: p.mimeType ?? 'image/jpeg' } as unknown as Blob;
}
