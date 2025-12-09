"use client";
import { MdKeyboardArrowRight } from "react-icons/md";

const HelpSupport = ({ onNavigate }) => {
  const settingsOptions = [
    {
      id: "questions",
      title: "Common Questions",
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    },
    {
      id: "tickets",
      title: "Tickets",
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    },
  ];

  const handleClick = (option) => {
    if (option.id === "questions") {
      onNavigate({ id: "questions", title: "Common Questions" });
    }
    if (option.id === "tickets") {
      onNavigate({
        id: "tickets",
        title: "Tickets",
      });
    } else option;
  };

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

export default HelpSupport;
