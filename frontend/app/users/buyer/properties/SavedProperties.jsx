import { useState, useCallback, useEffect, useMemo } from "react";
import { IoChevronDownOutline } from "react-icons/io5";
import { FaFilter, FaHeart } from "react-icons/fa";
import styles from "@/app/styles/styles";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { PropertyCard } from "@/app/shared/components/Cards";
import { Pagination } from "@/app/components/Tables";
import BuyerFilter from "@/app/buyer/properties/components/BuyerFilter";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const SORT_OPTIONS = [
  "Price Low - High",
  "Price High - Low",
  "Newest",
  "Popular",
];

const initialFormData = {
  units: 0,
  beds: 0,
  baths: 0,
  lotSize: 0,
  squareFootage: { start: 200, end: 800 },
  price: { start: 300000, end: 1200000 },
  propertyType: "",
  selectedState: "",
  selectedCity: "",
  selectedNeighborhood: "",
  tourAvailability: "",
  concessions: false,
  states: [],
  cities: [],
  neighborhoods: [],
};

export default function SavedProperties() {
  const [formData, setFormData] = useState(initialFormData);
  const [sortOption, setSortOption] = useState(SORT_OPTIONS[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const id = localStorage.getItem("id");
      if (id) {
        setUserId(id);
        console.log(userId)
      }
    }
  }, []);

  const itemsPerPage = 9;
  const totalPages = useMemo(
    () => (totalCount ? Math.ceil(totalCount / itemsPerPage) : 1),
    [totalCount]
  );

  const isFormDataUpdated = useCallback(
    () => JSON.stringify(formData) !== JSON.stringify(initialFormData),
    [formData]
  );

  const handleInputChange = ({ target: { name, value, type, checked } }) => {
    const updatedValue = type === "checkbox" ? checked : value;
    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
      ...(name === "propertyType" && value !== prev.propertyType
        ? { beds: 0, baths: 0, units: 0, lotSize: 0 }
        : {}),
    }));
  };

  const handleRangeChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: { start: value[0], end: value[1] },
    }));
  };

  const parsePrice = (price) => parseInt(price.replace(/[$,]/g, ""), 10);

  const sortProperties = (option) => {
    const sorted = [...properties].sort((a, b) => {
      if (option === "Price Low - High")
        return parsePrice(a.price) - parsePrice(b.price);
      if (option === "Price High - Low")
        return parsePrice(b.price) - parsePrice(a.price);
      if (option === "Newest") return b.id - a.id;
      return 0;
    });
    setProperties(sorted);
  };

  const handleSortChange = (option) => {
    setSortOption(option);
    sortProperties(option);
    setDropdownOpen(false);
  };

  const bufferToBase64 = (buffer) =>
    `data:image/jpeg;base64,${Buffer.from(buffer).toString("base64")}`;

  const buildQueryParams = (data) => {
    const params = [
      data.price.start && data.price.end
        ? `priceMin=${data.price.start}&priceMax=${data.price.end}`
        : "",
      data.squareFootage.start && data.squareFootage.end
        ? `squareFootageMin=${data.squareFootage.start}&squareFootageMax=${data.squareFootage.end}`
        : "",
      data.beds ? `beds=${data.beds}` : "",
      data.baths ? `baths=${data.baths}` : "",
      data.propertyType
        ? `propertyType=${encodeURIComponent(data.propertyType)}`
        : "",
      data.selectedState
        ? `state=${encodeURIComponent(data.selectedState)}`
        : "",
      data.selectedCity ? `city=${encodeURIComponent(data.selectedCity)}` : "",
      data.selectedNeighborhood
        ? `neighborhood=${encodeURIComponent(data.selectedNeighborhood)}`
        : "",
      data.tourAvailability ? `tourAvailability=${data.tourAvailability}` : "",
      data.concessions ? `concessions=${data.concessions}` : "",
    ];
    return params.filter(Boolean).join("&");
  };

  const fetchProperties = async (page = 1) => {
    setLoading(true);
    const queryParams = buildQueryParams(formData);
    const projection = {
      property_details_id: 1,
      total_rentable_Square_footage: 1,
      property_type: 1,
      property_name: 1,
      state: 1,
      city: 1,
      price: 1,
      "specifications.bedrooms": 1,
      "specifications.bathrooms": 1,
    };
    const endpoint = `user/get-user-favorite-property?userId=${userId}&page=${page}&limit=${itemsPerPage}&projection=${encodeURIComponent(
      JSON.stringify(projection)
    )}&${queryParams}`;

    try {
      const data = await services.get(endpoint);
      console.log(endpoint);
      console.log(data);
      setTotalCount(data.totalCount);
      if (data?.properties) {
        setProperties(
          data.properties.map((item) => ({
            id: item._id,
            propertyId: item._id,
            title: item.property_name,
            imageUrl: item.property_details_id?.thumbnail?.data
              ? bufferToBase64(item.property_details_id.thumbnail.data)
              : "/images/thumbnail.png",
            location: item.state,
            price: `$${item.price.toLocaleString()}`,
            beds: item.specifications?.bedrooms || 0,
            baths: item.specifications?.bathrooms || 0,
            sqft: item.total_rentable_Square_footage || 0,
          }))
        );
      }
    } catch (error) {
      console.error("Error fetching properties:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProperties(currentPage);
  }, [formData, currentPage]);

  const toggleDropdown = () => setDropdownOpen((prev) => !prev);
  const toggleFilter = () => setFilterOpen((prev) => !prev);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchProperties(page);
  };

  return (
    <div className="flex flex-col md:flex-row gap-5">
      <div className="flex flex-col w-full bg-white rounded-lg shadow p-5 gap-5">
        <div className="flex justify-between items-center">
          <div className="flex flex-col gap-2.5">
            <h6 className={`${styles.heading6} text-gray`}>Saved Properties</h6>
            <p className={`${styles.inputText} text-gray`}>
              There are currently {totalCount} properties.
            </p>
          </div>
          <div className="flex items-center gap-5">
            {isFormDataUpdated() && (
              <button
                className={`${styles.inputText} flex items-center gap-4 border bg-white p-2 hover:border-dark-slate-blue hover:bg-dark-slate-blue hover:text-white rounded-md`}
              >
                Saved Searches <FaHeart className="h-3 w-3" />
              </button>
            )}
            <div className="relative">
              <button
                className={`${styles.inputText} flex items-center gap-2 border bg-white px-4 py-2 rounded-md`}
                onClick={toggleDropdown}
              >
                {sortOption} <IoChevronDownOutline className="h-4 w-4" />
              </button>
              {dropdownOpen && (
                <div className="absolute z-10 w-48 bg-white shadow rounded-md">
                  {SORT_OPTIONS.map((option) => (
                    <div
                      key={option}
                      className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSortChange(option)}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              className="border bg-white p-2 hover:border-dark-slate-blue hover:bg-dark-slate-blue hover:text-white rounded-md"
              onClick={toggleFilter}
            >
              <FaFilter className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div
          className={`grid gap-5 ${
            filterOpen
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-3"
          }`}
        >
          {loading ? (
            <LoadingComponent />
          ) : (
            properties.map((property) => (
              <PropertyCard key={property.id} {...property} userId={userId} />
            ))
          )}
        </div>
        <div className="flex justify-center mt-4">
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
      {filterOpen && (
        <div className="w-full md:w-1/4">
          <BuyerFilter
            formData={formData}
            onChange={handleInputChange}
            onRangeChange={handleRangeChange}
            setFormData={setFormData}
          />
        </div>
      )}
    </div>
  );
}
