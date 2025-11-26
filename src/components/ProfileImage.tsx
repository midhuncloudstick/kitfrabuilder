import { useDispatch, useSelector } from "react-redux";
import { updateProfile, removeProfilePicture } from "@/redux/slices/ProfileSlice";
import { RootState } from "@/redux/store";
import { useRef } from "react";

const ProfileImage = () => {
  const dispatch = useDispatch();
  const { profilePicture, name } = useSelector((state: RootState) => state.profile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        dispatch(updateProfile({ profilePicture: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // ✅ Ensure input resets to allow re-selection of the same file
      fileInputRef.current.click();
    }
  };

  const handleRemovePicture = () => {
    dispatch(removeProfilePicture());

    // ✅ Reset the file input field so a new image can be selected
    setTimeout(() => {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }, 100);
  };

  return (
    <div className="relative flex flex-col items-center">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleImageChange}
      />

      <div
        className="w-24 h-24 rounded-full flex items-center justify-center bg-primary text-white text-3xl relative group"
      >
        {profilePicture ? (
          <img src={profilePicture} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
        ) : (
          <span>{name.charAt(0)}</span>
        )}

        {/* Edit button inside the preview (visible on hover) */}
        <button
          onClick={handleEditClick}
          className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white text-sm"
        >
          Edit
        </button>
      </div>

      {/* Small underlined remove text */}
      {profilePicture && (
        <button
          onClick={handleRemovePicture}
          className="text-xs text-red-600 underline mt-1"
        >
          Remove the profile picture
        </button>
      )}
    </div>
  );
};

export default ProfileImage;
