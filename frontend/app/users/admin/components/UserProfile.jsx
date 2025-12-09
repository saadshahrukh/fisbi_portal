import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { AiOutlineStop } from "react-icons/ai";
import styles from "@/app/styles/styles";
import NotificationHelper from "@/app/lib/utils/notifications";
import { useNotification } from "@/app/lib/utils/NotificationContext";

const UserProfile = ({ userData: initialUserData, onChange, isEditable }) => {
  const [userData, setUserData] = useState(initialUserData || {});
  const [photoChanged, setPhotoChanged] = useState(false);
  const fileInputRef = useRef(null);
  const { showNotificationPopup } = useNotification();

  useEffect(() => {
    if (initialUserData) {
      setUserData(initialUserData);
    }
  }, [initialUserData]);

  const handleChangeProfilePhoto = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== "image/jpeg") {
      showNotificationPopup(
        NotificationHelper.imageUploadInvalid.title,
        NotificationHelper.imageUploadInvalid.description,
        NotificationHelper.imageUploadInvalid.color,
        NotificationHelper.imageUploadInvalid.iconType
      );
      return;
    }

    const maxSizeInBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      showNotificationPopup(
        NotificationHelper.imageUploadTooLarge.title,
        NotificationHelper.imageUploadTooLarge.description,
        NotificationHelper.imageUploadTooLarge.color,
        NotificationHelper.imageUploadTooLarge.iconType
      );
      return;
    }

    try {
      const compressedFile = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 200,
        useWebWorker: true,
      });

      const base64 = await imageCompression.getDataUrlFromFile(compressedFile);

      const updatedUserData = { ...userData, profile_img: base64 };
      setUserData(updatedUserData);
      setPhotoChanged(true);
      onChange?.(updatedUserData);
    } catch (err) {
      showNotificationPopup(
        NotificationHelper.imageUploadFailed.title,
        NotificationHelper.imageUploadFailed.description,
        NotificationHelper.imageUploadFailed.color,
        NotificationHelper.imageUploadFailed.iconType
      );
    }
  };

  const getFullName = () => {
    const fullName = `${userData?.first_name || ""} ${userData?.last_name || ""}`.trim();
    return fullName.length > 25 ? fullName.substring(0, 22) + "..." : fullName || "Enter Your Name";
  };

  return (
    <div className="flex flex-col bg-white rounded-lg shadow-md">
      {userData.disable && (
        <div className="flex flex-row bg-dark-slate-blue-100 items-center gap-2 py-3 px-5 rounded-t-lg">
          <AiOutlineStop className="text-dark-slate-blue" />
          <label className="text-dark-slate-blue text-sm mt-1">
            This record has been deactivated
          </label>
        </div>
      )}
      <div className="flex flex-row w-full items-center p-5 justify-between">
        <div className="flex flex-row relative items-center">
          <div className="relative">
            <div className="h-44 w-44 relative rounded-full overflow-hidden">
              <Image
                className="rounded-full object-cover"
                src={userData?.profile_img || "/images/fsbi_100x100.png"}
                alt="Profile photo"
                fill={true}
              />
            </div>
            {isEditable && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full cursor-pointer opacity-0 hover:opacity-100 transition-opacity duration-300">
                <label className="text-white text-sm cursor-pointer">
                  Change Photo
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpeg,.jpg"
                    className="hidden"
                    onChange={handleChangeProfilePhoto}
                  />
                </label>
              </div>
            )}
          </div>
          <div className="ml-4">
            <h3 className={`${styles.heading3} text-gray-800`}>
              {getFullName()}
            </h3>
            {isEditable && (
              <p
                className="text-gray-500 cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {photoChanged ? "Profile Photo Changed" : "Change profile photo"}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;