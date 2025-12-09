import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MdPhone, MdAdd, MdLink, MdLinkOff, MdEmail } from 'react-icons/md';
import styles from '@/app/styles/styles';

const AssignedVendor = ({ vendor }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isVendorAssigned, setIsVendorAssigned] = useState(true);

  const handleLinkClick = () => setIsVendorAssigned(false);

  return (
    <div className="flex flex-col bg-white p-5 w-[35%] rounded-lg shadow-lg gap-5">
      <h2 className={styles.heading5}>Assigned Vendor</h2>

      {isVendorAssigned ? (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image
                className="w-12 h-12 rounded-full bg-muted"
                alt="vendor-profile"
                src={vendor.image}
                width={48}
                height={48}
              />
              <div className="flex flex-col gap-1">
                <p className={`${styles.labelText} text-gray`}>{vendor.name}</p>
                <p className={`${styles.inputText} text-gray`}>{vendor.specialty}</p>
              </div>
            </div>
            <Link href={vendor.link}
              className="bg-dark-slate-blue-100 p-3 text-dark-slate-blue-500 rounded-full"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onClick={handleLinkClick}
            >
              {isHovered ? <MdLinkOff size={22} /> : <MdLink size={22} />}
            </Link>
          </div>

          <div className="flex flex-row gap-3">
            <p className={`${styles.inputText} text-gray`}>{vendor.city}, {vendor.state}</p>
            <p className={`${styles.inputText} text-gray`}>{vendor.service}</p>
          </div>

          <div className="flex gap-3">
            <button className={styles.buttonFit}>
              <MdPhone className="text-white mr-2" />
              <span className={`${styles.buttonText} text-white`}>Call</span>
            </button>
            <button className={`${styles.buttonOutline} text-dark-slate-blue`}>
              <MdEmail className="mr-2 text-dark-slate-blue" />
              <span className={`${styles.buttonText} text-dark-slate-blue`}>Email</span>
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center">
          <button
            className={`${styles.iconButton} text-dark-slate-blue bg-dark-slate-blue-100 hover:text-white hover:bg-dark-slate-blue rounded-full flex items-center`}
          >
            <MdAdd />
          </button>
          <p className={`mt-2 ${styles.inputText}`}>To add a vendor click here</p>
        </div>
      )}
    </div>
  );
};

export default AssignedVendor;
