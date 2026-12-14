import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';

export function MediaPicker({ onPick }) {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (can('media.view'))
      apiRequest('/api/admin/media')
        .then((d) => setItems(d.media))
        .catch(() => setItems([]));
  }, [can]);
  if (!items.length) return null;
  return (
    <select
      className="mt-2 w-full border border-neutral-300 px-3 py-2 text-sm"
      aria-label="Choose from Media Library"
      value=""
      onChange={(e) => onPick(items.find((item) => item.id === e.target.value))}
    >
      <option disabled value="">
        Choose from Media Library
      </option>
      {items.map((item) => (
        <option value={item.id} key={item.id}>
          {item.title}
        </option>
      ))}
    </select>
  );
}

export async function prepareImage(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw new Error('Select a JPEG, PNG or WebP image.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    for (const width of [1800, 1400, 1000, 700]) {
      const scale = Math.min(1, width / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const content = canvas.toDataURL('image/webp', 0.86).split(',')[1];
      if (content.length <= 960000) return content;
    }
    throw new Error('Choose a smaller image.');
  } finally {
    bitmap.close();
  }
}
