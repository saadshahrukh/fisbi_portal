// app/user-setting/components/SettingsSidebar.jsx
import {
    FaUserCog,
    FaBell,
    FaHeart,
    FaLink,
    FaQuestionCircle,
    FaSearch,
   
  } from 'react-icons/fa';
  import { MdKeyboardArrowRight } from "react-icons/md";
  const iconsMap = {
    FaUserCog: FaUserCog,
    FaBell: FaBell,
    FaHeart: FaHeart,
    FaLink: FaLink,
    FaQuestionCircle: FaQuestionCircle,
    FaSearch: FaSearch,
  };
  
  export default function SettingsSidebar({ tabs, selectedId, onSelect }) {
    return (
      <div className="flex flex-col divide-y">
        {tabs.map((tab) => {
          const Icon = iconsMap[tab.icon];
          const isSelected = selectedId === tab.id;
  
          return (
            <button
              key={tab.id}
              onClick={() => onSelect(tab)}
              className={`flex items-start p-4 w-full text-left hover:bg-gray-100 transition ${
                isSelected ? 'bg-gray-100' : ''
              }`}
            >
              <div className=" text-2xl text-dark-slate-blue-800 mt-1 bg-dark-slate-blue-200 p-3 rounded-full">
                <Icon size={24} />
              </div>
              <div className="ml-4">
                <div className="font-semibold text-gray-800">{tab.title}</div>
                <div className="text-sm text-gray-500">{tab.description}</div>
              </div>
              <div className="ml-auto text-gray-800 my-auto">
                <span className=" font-bold">
              <MdKeyboardArrowRight size={24} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    );
  }
  