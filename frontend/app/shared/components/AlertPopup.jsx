'use client';


 const AlertPopup = ({ isVisible, onClose, imageUrl, headingText, button1Text, button2Text }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
    <div className="bg-white rounded-[10px] px-[50px] pt-[40px] pb-[50px] w-auto text-center relative shadow-lg">
      {/*  dynamic Icon */}
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Alert Icon"
          className="mx-auto my-2  w-[70px] "
        />
      )}

      {/* dynamic Heading */}
      <h2 className="text-gray-800 text-[18px] font-medium mb-5">
        {headingText}
      </h2>

      {/* dynamic Buttons */}
      <div className="flex justify-center gap-4">
      <button
  onClick={() => onClose("close")}
  className="px-6 py-2 bg-dark-slate-blue-200 text-gray-800 rounded font-medium hover:bg-gray-300"
>
  {button1Text}
</button>
<button
  onClick={() => onClose("trigger")}
  className="px-6 py-2 bg-dark-slate-blue-900 text-white rounded font-medium hover:bg-dark-slate-blue-800"
>
  {button2Text}
</button>
      </div>
    </div>
  </div>
  );
};


export default AlertPopup ;