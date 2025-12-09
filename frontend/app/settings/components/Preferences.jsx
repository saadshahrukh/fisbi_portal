"use client";
import { MdKeyboardArrowRight } from "react-icons/md";

const Preferences = ({ onNavigate }) => {
  const settingsOptions = [
    {
      id: "fav-properties",
      title: "Favorited Properties",
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    },
    {
      id: "alerts",
      title: "Search Alerts",
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    },
    {
      id: "viewed",
      title: "Viewed Properties",
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    },
  ];

const handleClick = (option) => { 
    if (option.id === "fav-properties") {
        onNavigate({        id : "fav-properties", 
        title : "Favourited Properties"
    });

    } 
    if (option.id === "alerts") {
        onNavigate({
            id : "alerts",
            title : "Search Alerts"
        })
    }
    if (option.id === "viewed") {
        onNavigate({
            id : "viewed",
            title : "Viewed Properties"
        })
    } else (option)
}

  return (
    <div className="p-6">
      <div className="divide-y rounded-md overflow-hidden shadow">
        {settingsOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => handleClick(option)}
            className="w-full text-left px-6 py-4 hover:bg-gray-50 group relative"
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold text-lg text-gray-800">
                  {option.title}
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  {option.description}
                </div>
              </div>
              <MdKeyboardArrowRight
                size={24}
                className="text-gray-400 group-hover:text-gray-600"
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Preferences;