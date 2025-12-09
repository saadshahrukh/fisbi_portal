import { MdOutlineSearch } from "react-icons/md";
import styles from "@/app/styles/styles";

const SearchBar = ({
  searchTerm,
  onSearchChange,
  placeholder = "Search",
  customStyles = "",
  width,
}) => {
  return (
    <div className={`flex items-center relative`} style={{ width }}>
      <input
        type="text"
        value={searchTerm}
        onChange={onSearchChange}
        placeholder={placeholder}
        className={`${styles.inputText} border-none pl-10 py-3 rounded-md text-gray-400 focus:outline-none w-full ${customStyles}`}
      />
      <MdOutlineSearch className="absolute left-3 text-gray-400" size={24} />
    </div>
  );
};

export default SearchBar;
