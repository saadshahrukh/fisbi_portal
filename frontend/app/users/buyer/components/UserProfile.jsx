import { useState, useEffect } from "react";
import Image from "next/image";
import { AiOutlineStop } from "react-icons/ai";
import styles from "@/app/styles/styles";

const UserProfile = ({ userData: initialUserData, isEditable }) => {
  const [userData, setUserData] = useState(initialUserData || {});
  const [photoChanged, setPhotoChanged] = useState(false);

  useEffect(() => {
    const checkAndConvertProfileImage = async () => {
      if (initialUserData?.profile_img) {
        const isBase64 = initialUserData.profile_img.startsWith("data:image/");
        if (!isBase64) {
          // Convert the profile picture to base64
          const base64Image = await convertImageToBase64(
            initialUserData.profile_img
          );
          setUserData((prev) => ({
            ...prev,
            profile_img: base64Image,
          }));
        }
      }
    };

    setUserData(initialUserData);
    checkAndConvertProfileImage();
  }, [initialUserData]);

  const handleChangeProfilePhoto = (event) => {
    if (!isEditable) return; // Prevent changes if not editable
    const file = event.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUserData((prev) => ({
          ...prev,
          profile_img: e.target.result,
        }));
        setPhotoChanged(true);
        console.log("Profile Picture URL (after change):", e.target.result);
        userData.profile_img = e.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please select a valid image file.");
    }
  };

  const convertImageToBase64 = (imageUrl) => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(xhr.response);
      };
      xhr.open("GET", imageUrl);
      xhr.responseType = "blob";
      xhr.send();
    });
  };
  const getFullName = () => {
    const fullName = `${userData?.first_name || ""} ${userData?.last_name || ""}`.trim();
    if (fullName.length > 25) {
      return fullName.substring(0, 22) + '...';
    }
    return fullName || "Enter Your Name";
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
                layout="fill"
              />
            </div>
            {isEditable && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full cursor-pointer opacity-0 hover:opacity-100 transition-opacity duration-300">
                <label className="text-white text-sm cursor-pointer">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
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
                onClick={() =>
                  document.querySelector('input[type="file"]').click()
                }
              >
                {photoChanged
                  ? "Profile Photo Changed"
                  : "Change profile photo"}
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
