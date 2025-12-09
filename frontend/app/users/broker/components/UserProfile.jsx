import { useRef, useState } from "react";
import Image from "next/image";
import { AiOutlineStop } from "react-icons/ai";
import styles from "@/app/styles/styles";

const UserProfile = ({ userData = {}, onChange, isEditable }) => {
  const fileInputRef = useRef(null);
  const [photoChanged, setPhotoChanged] = useState(false);

  const handleChangeProfilePhoto = (event) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const updatedUserData = { ...userData, profile_img: reader.result };
        onChange(updatedUserData);
        setPhotoChanged(true);
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please select a valid image file.");
    }
  };

  const getFullName = () => {
    const fullName = `${userData.first_name || ""} ${userData.last_name || ""}`.trim();
    if (!fullName) return "Enter Your Name";
    return fullName.length > 25 ? `${fullName.slice(0, 22)}...` : fullName;
  };

  return (
    <div className="flex flex-col bg-white rounded-lg shadow-md p-5">
      {userData.disable && (
        <div className="flex items-center gap-2 py-3 px-5 rounded-t-lg bg-red-100">
          <AiOutlineStop className="text-dark-slate-blue" />
          <label className="text-dark-slate-blue">
            This record has been deactivated
          </label>
        </div>
      )}

      <div className="flex items-center relative p-5">
        <div className="relative h-44 w-44 rounded-full overflow-hidden">
          <Image
            className="rounded-full object-cover"
            src={userData.profile_img || "/images/fsbi_100x100.png"}
            alt={`${getFullName()}'s profile photo`}
            fill
            sizes="96px"
            priority
          />

          {isEditable && (
            <div
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full cursor-pointer opacity-0 hover:opacity-100 transition-opacity duration-300"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="text-white text-sm">Change Photo</span>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleChangeProfilePhoto}
            className="hidden"
          />
        </div>

        <div className="ml-4">
          <h3 className={`${styles.heading3} text-gray-800`}>{getFullName()}</h3>
          {isEditable && (
            <p
              className="text-gray-500 cursor-pointer select-none"
              onClick={() => fileInputRef.current?.click()}
            >
              {photoChanged ? "Profile Photo Changed" : "Change profile photo"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
