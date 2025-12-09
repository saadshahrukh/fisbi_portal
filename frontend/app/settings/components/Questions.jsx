"use client";
import { FiArrowUpRight } from "react-icons/fi";

const Question = () => {
  const sections = [
    {
      title: "Billings & Plans",
      topics: [
        "Plans & Prices",
        "Plans & add-ons",
        "I can't log in to FSBi",
        "Discounts"
      ]
    },
    {
      title: "Using FSBi",
      topics: [
        "Parental Controls",
        "Guide",
        "Fix Bugs",
        "News"
      ]
    },
    {
      title: "What’s on FSBi",
      topics: [
        "New this month",
        "Blogs & news",
        "Issues",
        "Portal Issue"
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">How can we help you?</h2>
        <p className="text-sm text-gray-500 mt-1">Here is your most recent history</p>
      </div>

      {/* Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section, idx) => (
          <div
            key={idx}
            className="border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow"
          >
            <h3 className="font-semibold text-gray-800 mb-3">{section.title}</h3>
            <ul className="space-y-2">
              {section.topics.map((topic, index) => (
                <li key={index}>
                  <button className="text-sm text-dark-slate-blue-900 font-semibold hover:underline">
                    {topic}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Footer Link */}
      <div className=" mt-6 flex justify-between">
      <span className="ttext-xl font-bold text-gray-800  hover:underline text-[20px]">
          What are you looking for ? 
        </span>
        <button className="text-sm text-blue-800 font-semibold hover:underline ">
          View All Topics
        </button>
      </div>
      
    </div>
  );
};

export default Question;
