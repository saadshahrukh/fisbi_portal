import React, { useState } from 'react';

const NotificationPreference = () => {
  const [prefs, setPrefs] = useState({
    emailNotifications: false,
    newPropertyListings: false,
    priceChangeNotifications: false,
    latestPromotions: false,
    chatNotifications: false,
  });

  const handleToggle = (key) => {
    setPrefs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = () => {
    // Replace this with actual save logic (API call, context update, etc.)
    console.log('Saved preferences:', prefs);
    alert('Preferences saved!');
  };

  return (
    <div className=" mx-auto bg-white rounded-lg p-8 ">
      <div className="divide-y divide-gray-200">
        <div className="flex items-center justify-between pb-7 text-gray-800 font-medium text-[18px] ">
          <span>Receive email notifications</span>
          <button
            onClick={() => handleToggle('emailNotifications')}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none ${prefs.emailNotifications ? 'bg-dark-slate-blue-800' : 'bg-gray-500'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${prefs.emailNotifications ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between py-7  text-gray-800 font-medium text-[18px]">
          <span>Receive notifications from new property listings</span>
          <button
            onClick={() => handleToggle('newPropertyListings')}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none ${prefs.newPropertyListings ? 'bg-dark-slate-blue-800' : 'bg-gray-500'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${prefs.newPropertyListings ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between py-7  text-gray-800 font-medium text-[18px]">
          <span>Receive notifications for price changes on saved properties</span>
          <button
            onClick={() => handleToggle('priceChangeNotifications')}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none ${prefs.priceChangeNotifications ? 'bg-dark-slate-blue-800' : 'bg-gray-500'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${prefs.priceChangeNotifications ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between py-7  text-gray-800 font-medium text-[18px]">
          <span>Receive notifications for latest promotions</span>
          <button
            onClick={() => handleToggle('latestPromotions')}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none ${prefs.latestPromotions ? 'bg-dark-slate-blue-800' : 'bg-gray-500'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${prefs.latestPromotions ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between py-7  text-gray-800 font-medium text-[18px]">
          <span>Receive chat notifications</span>
          <button
            onClick={() => handleToggle('chatNotifications')}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none ${prefs.chatNotifications ? 'bg-dark-slate-blue-800' : 'bg-gray-500'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${prefs.chatNotifications ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
      </div>
      <div className="mt-8 text-right">
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-dark-slate-blue-900 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none"
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default NotificationPreference;
