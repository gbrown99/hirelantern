import { useEffect, useState } from 'react';

// A file picker that shows the photo before it's uploaded.
export default function PhotoField({ label, currentPhoto }) {
  const [preview, setPreview] = useState(null);

  // Let go of a preview once it isn't shown anymore.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function handleChange(event) {
    const file = event.target.files[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  const photo = preview ?? currentPhoto;
  return (
    <div className="flex items-center gap-4">
      {photo && <img src={photo} alt="" className="size-20 rounded-full object-cover" />}
      <div className="field min-w-0">
        <label htmlFor="profilePhoto">{label}</label>
        <input
          id="profilePhoto"
          name="profilePhoto"
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleChange}
        />
        <small>PNG, JPEG or WebP, up to 5 MB</small>
      </div>
    </div>
  );
}
