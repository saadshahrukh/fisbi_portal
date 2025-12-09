import React, { useState, useEffect, useRef } from "react";
import styles from "@/app/styles/styles";
import { NotificationPopup } from "@/app/shared/components/Popups";
import Image from "next/image";
import { AiOutlinePlus, AiOutlineDelete } from "react-icons/ai";

const UploadImageComponent = ({ images, setImages, formData }) => {
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);
  const [draggedIndex, setDraggedIndex] = useState(null);

  const imagesPerSlide = 5;
  const totalSlides = Math.ceil(images.length / imagesPerSlide);

  const handleUploadImage = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(
      (file) => file.size <= 5 * 1024 * 1024 && file.type === "image/jpeg"
    );
    if (validFiles.length !== files.length) {
      showNotification({
        title: "Upload Warning",
        description:
          "Some files were excluded because they were either too large or not in JPG format.",
        color: "border-yellow-400",
        iconType: "warning",
      });
    }
    if (images.length + validFiles.length > 15) {
      showNotification({
        title: "Upload Error",
        description: "Cannot upload more than 15 images.",
        color: "border-red-400",
        iconType: "error",
      });
      return;
    }
    const newImages = [...images, ...validFiles];
    formData["images"] = newImages;
    setImages(newImages);
  };

  const handleDeleteImage = (index) => {
    const updatedImages = images.filter((_, i) => i !== index);
    URL.revokeObjectURL(images[index]);
    setImages(updatedImages);
    formData["images"] = updatedImages
  };

  const handleDragStart = (index) => (e) => {
    setDraggedIndex(index);
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (index) => (e) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      const newImages = [...images];
      const draggedImage = newImages[draggedIndex];
      newImages.splice(draggedIndex, 1);
      newImages.splice(index, 0, draggedImage);
      setImages(newImages);
      setDraggedIndex(null);
    }
  };

  const showNotification = ({ title, description, color, iconType }) => {
    setNotificationData({ title, description, color, iconType });
    setIsNotificationVisible(true);
  };

  const handleCloseNotification = () => {
    setIsNotificationVisible(false);
  };

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image));
    };
  }, [images]);

  useEffect(() => {
    if (sliderRef.current) {
      sliderRef.current.scrollLeft =
        currentSlide * sliderRef.current.clientWidth;
    }
  }, [currentSlide]);

  const handleDotClick = (index) => () => {
    setCurrentSlide(index);
  };

  const renderDots = () => (
    <div className="flex justify-center gap-2 mt-4">
      {Array.from({ length: totalSlides }).map((_, index) => (
        <button
          key={index}
          className={`w-3 h-3 rounded-full ${index === currentSlide
              ? "bg-dark-slate-blue"
              : "bg-dark-slate-blue-400"
            }`}
          onClick={handleDotClick(index)}
        />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col bg-white p-5 rounded-lg shadow w-full gap-5">
      <h2 className={`${styles.heading5} text-gray`}>Upload photos</h2>
      <div className="border-2 border-dashed border-gray-300 p-[15%] rounded-lg text-center w-full">
        <input
          type="file"
          multiple
          accept="image/jpeg" // Restrict file types to JPG
          onChange={handleUploadImage}
          className="hidden"
          id="upload-images"
        />
        <label
          htmlFor="upload-images"
          className={`${styles.iconButton} p-3  mx-auto mb-4 rounded-full shadow-lg cursor-pointer text-gray bg-white hover:text-white hover:bg-dark-slate-blue`}
        >
          <AiOutlinePlus style={{ fontSize: 24 }} />
        </label>
        <p className={`${styles.paragraph} text-gray`}>
          Upload Images Max Size 5MB
        </p>
        <p className={`${styles.labelText} text-dark-slate-blue`}>
          The first image is a thumbnail, and only up to 15 pictures are
          permitted.
        </p>
      </div>
      <div className="relative mt-4 max-w-full overflow-hidden">
        <div
          ref={sliderRef}
          className="flex flex-row gap-5 scroll-hidden"
          style={{ scrollSnapType: "x mandatory", scrollBehavior: "smooth" }}
        >
          {Array.from({ length: totalSlides }).map((_, slideIndex) => (
            <div
              key={`slide-${slideIndex}`}
              className="flex flex-row gap-2"
              style={{ minWidth: "100%" }}
            >
              {images
                .slice(
                  slideIndex * imagesPerSlide,
                  (slideIndex + 1) * imagesPerSlide
                )
                .map((image, index) => (
                  <div
                    key={`image-${slideIndex * imagesPerSlide + index}`}
                    className="relative w-1/5 p-2 flex-shrink-0"
                    draggable
                    onDragStart={handleDragStart(
                      slideIndex * imagesPerSlide + index
                    )}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop(slideIndex * imagesPerSlide + index)}
                  >
                    <button
                      onClick={() =>
                        handleDeleteImage(slideIndex * imagesPerSlide + index)
                      }
                      className={`${styles.iconButton} rounded-md text-gray absolute top-2 right-2 p-1 shadow-lg bg-white hover:text-white hover:bg-dark-slate-blue`}
                    >
                      <AiOutlineDelete style={{ fontSize: 18 }} />
                    </button>
                    <Image
                      src={URL.createObjectURL(image)}
                      alt={`uploaded ${slideIndex * imagesPerSlide + index}`}
                      className="object-cover rounded-lg"
                      width={200}
                      height={150}
                      style={{ width: "100%", height: "100%" }} // Set image dimensions to 100%
                    />
                  </div>
                ))}
            </div>
          ))}
        </div>
        {renderDots()}
      </div>

      {isNotificationVisible && (
        <NotificationPopup
          title={notificationData.title}
          description={notificationData.description}
          color={notificationData.color}
          onClose={handleCloseNotification}
          iconType={notificationData.iconType}
        />
      )}
    </div>
  );
};

export default UploadImageComponent;
