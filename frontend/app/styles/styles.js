import 'react-datepicker/dist/react-datepicker.css';


const styles = {
  boxWidth: "lg:max-w-[1240px] w-full", // Full width, max 1240px

  heading1:
    "font-poppins font-bold text-white xs:text-[2.875rem] text-[2rem] xs:leading-[4.375rem] sm:leading-[3.4375rem] leading-[2.5rem]", // Main heading styles
  heading2:
    "font-poppins font-bold xs:text-[2.25rem] text-[1.75rem] xs:leading-[3.375rem] leading-[2.25rem]", // Subheading styles
  heading3:
    "font-poppins font-semibold text-gray xs:text-[1.875rem] text-[1.375rem] xs:leading-[2.1875rem] leading-[1.5625rem]", // Smaller subheading
  heading4:
    "font-poppins font-semibold text-gray xs:text-[1.5rem] text-[1rem] xs:leading-[2.5rem] leading-[1.875rem]", // Smaller heading
  heading5:
    "font-poppins font-semibold text-gray sm:text-[1.25rem] text-[1.125rem] xs:leading-[1.875rem] leading-[1.625rem]", // Text for subheadings
  heading6:
    "font-poppins font-semibold text-gray xs:text-[1.125rem] text-[0.875rem] xs:leading-[1.625rem] leading-[1.375rem]", // Smallest heading

  paragraph:
    "font-poppins font-normal text-gray sm:text-[1.125rem] text-[1rem] xs:leading-[1.625rem] leading-[1.5rem]", // Paragraph text
  paragraphBold:
    "font-poppins font-bold sm:text-[1.125rem] text-[1rem] xs:leading-[1.625rem] leading-[1.5rem]", // Bold paragraph text

  buttonText:
    "font-poppins font-semibold text-gray text-[1rem] leading-[1.25rem] xs:text-[0.875rem] xs:leading-[1.125rem]", // Button text
  labelText:
    "font-poppins font-semibold text-gray text-[1rem] leading-[1.25rem] xs:text-[0.875rem] xs:leading-[1.125rem]", // Label text
  sidebarText:
    "font-poppins font-normal text-gray text-[1.25rem] leading-[1.5rem] xs:text-[1.125rem] xs:leading-[1.375rem]", // Sidebar text
  sidebarSubmenuText:
    "font-poppins font-normal text-gray text-[1.125rem] leading-[1.375rem] xs:text-[1rem] xs:leading-[1.25rem]", // Submenu sidebar text
  inputText:
    "font-poppins font-normal text-gray text-[1rem] leading-[1.5rem] xs:text-[0.875rem] xs:leading-[1.25rem]", // Input text
  spanText:
    "font-poppins font-normal text-gray text-sm xs:text-xs leading-[1.75rem] xs:leading-[1.5rem]", // Small span text
  tableHead:
    "font-poppins font-semibold text-gray text-sm xs:text-xs leading-[1.75rem] xs:leading-[1.5rem]", // Table header
  tableData:
    "font-poppins font-normal text-gray text-sm xs:text-xs leading-[1.75rem] xs:leading-[1.5rem]", // Table data
  inputTextSm:
    "font-poppins font-normal text-gray text-xs xs:text-xxs leading-[1.75rem] xs:leading-[1.5rem]", // Small input text

  flexCenter: "flex justify-center items-center", // Centered flex container
  flexStart: "flex justify-center items-start", // Top-aligned flex container

  paddingX: "sm:px-14 px-6", // Horizontal padding
  paddingY: "sm:py-14 py-6", // Vertical padding
  padding: "sm:p-14 p-6", // All-around padding

  marginX: "sm:mx-14 mx-6", // Horizontal margin
  marginY: "sm:my-14 my-6", // Vertical margin

  buttonLg:
    "flex p-[1.25rem] px-[1.5625rem] justify-center items-center w-full bg-dark-slate-blue text-white rounded-md outline-none transform scale-100 hover:scale-105", // Large button
  buttonFit:
    "flex p-[0.625rem] px-[1.25rem] justify-center items-center w-fit bg-dark-slate-blue text-white rounded-md outline-none transform scale-100 hover:scale-105", // Fit-width button
  buttonOutline:
    "flex p-[0.625rem] px-[1.25rem] justify-center items-center w-fit bg-white text-dark-slate-blue border-2 border-dark-slate-blue rounded-md outline-none transform scale-100 hover:scale-105", // Outline button
  iconButton: "flex w-fit p-[0.625rem] align-items-[flex-start]", // Icon button
  buttonSmall:
    "flex p-[0.3125rem] px-[0.625rem] items-center transform scale-100 rounded-[0.3125rem] bg-titan-white hover:text-white hover:bg-dark-slate-blue transform scale-105", // Small button
};

export const layout = {
  section: `flex md:flex-row flex-col ${styles.paddingY}`, // Section layout
  sectionReverse: `flex md:flex-row flex-col-reverse ${styles.paddingY}`, // Reversed section layout

  sectionImgReverse: `flex-1 flex ${styles.flexCenter} md:mr-10 mr-0 md:mt-0 mt-10 relative`, // Image section, reversed
  sectionImg: `flex-1 flex ${styles.flexCenter} md:ml-10 ml-0 md:mt-0 mt-10 relative`, // Image section
  sectionInfo: `flex-1 ${styles.flexStart} flex-col`, // Info section layout
};

export default styles;
