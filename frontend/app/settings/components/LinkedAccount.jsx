"use client";
import { useState } from 'react';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { DynamicInput, DynamicDropdown } from '@/app/components/DynamicComponents';

const LinkedAcc = ({ onSave }) => {
  const socialMediaOptions = ['LinkedIn', 'Facebook', 'Instagram'];
  const [links, setLinks] = useState([{ platform: 'LinkedIn', url: '' }]);

  const addMore = () => {
    setLinks([...links, { platform: 'LinkedIn', url: '' }]);
  };

  const handlePlatformChange = (index, value) => {
    const newLinks = [...links];
    newLinks[index].platform = value;
    setLinks(newLinks);
  };

  const handleUrlChange = (index, value) => {
    const newLinks = [...links];
    newLinks[index].url = value;
    setLinks(newLinks);
  };

  const handleDelete = (index) => {
    const newLinks = links.filter((_, i) => i !== index);
    setLinks(newLinks);
  };

  return (
    <div className="p-6">
      

      {links.map((link, index) => (
        <div key={index} className="flex gap-4 items-end mb-4">
          <div className="w-1/5">
            <DynamicDropdown
              label=""
              name="platform"
              value={link.platform}
              onChange={(e) => handlePlatformChange(index, e.target.value)}
              options={socialMediaOptions}
              width="w-full"
            />
          </div>
          
          <div className="w-4/5">
            <DynamicInput
              label=""
              type="url"
              placeholder="Paste link"
              value={link.url}
              onChange={(e) => handleUrlChange(index, e.target.value)}
              width="w-full"
            />
          </div>

          <button 
            onClick={() => handleDelete(index)}
            className="text-dark-slate-blue-200 hover:text-dark-slate-blue-900 mb-1"
          >
            <FaTrash className="w-6 h-6 mb-2" />
          </button>
        </div>
      ))}

      <button
        onClick={addMore}
        className="mt-10  flex items-center gap-2 bg-dark-slate-blue-900 py-2 px-6 rounded-xl text-titan-white text-[16px] font-medium"
      >
        <FaPlus size={20} />   Add more
      </button>
    </div>
  );
};

export default LinkedAcc;