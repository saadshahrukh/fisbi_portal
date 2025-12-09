import { useState, useEffect } from "react";
import PropertyCard from '@/app/shared/components/PropertyCard';

const CustomSlider = ({ properties }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [itemsPerSlide, setItemsPerSlide] = useState(2); // Default number of properties per slide

    useEffect(() => {
        // Update items per slide based on window width
        const updateItemsPerSlide = () => {
            setItemsPerSlide(window.innerWidth < 1400 ? 1 : 2);
        };

        updateItemsPerSlide();
        window.addEventListener('resize', updateItemsPerSlide);

        return () => window.removeEventListener('resize', updateItemsPerSlide);
    }, []);

    const nextSlide = () => {
        setCurrentIndex((prevIndex) =>
            prevIndex === Math.ceil(properties.length / itemsPerSlide) - 1 ? 0 : prevIndex + 1
        );
    };

    const prevSlide = () => {
        setCurrentIndex((prevIndex) =>
            prevIndex === 0 ? Math.ceil(properties.length / itemsPerSlide) - 1 : prevIndex - 1
        );
    };

    const goToSlide = (index) => {
        setCurrentIndex(index);
    };

    const totalSlides = Math.ceil(properties.length / itemsPerSlide);
    const slideWidth = `${100 / itemsPerSlide}%`; // Width for each slide

    return (
        <div className="relative w-full overflow-hidden">
            <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{
                    transform: `translateX(-${(currentIndex * 100) / itemsPerSlide}%)`,
                    width: `${totalSlides * 100}%`
                }}
            >
                {properties.map((property, index) => (
                    <div
                        key={index}
                        className="flex-none"
                        style={{ width: slideWidth }} // Set width for each slide
                    >
                        <PropertyCard
                            imageUrl={property.imageUrl}
                            title={property.title}
                            location={property.location}
                            price={property.price}
                            beds={property.beds}
                            baths={property.baths}
                            sqft={property.sqft}
                        />
                    </div>
                ))}
            </div>

            {/* Dots Navigation */}
            <div className="relative bottom-4 w-full flex justify-center space-x-2">
                {Array.from({ length: totalSlides }).map(
                    (_, index) => (
                        <div
                            key={index}
                            className={`h-2 w-2 rounded-full cursor-pointer ${currentIndex === index ? 'bg-gray-800' : 'bg-gray-400'}`}
                            onClick={() => goToSlide(index)}
                        ></div>
                    )
                )}
            </div>
        </div>
    );
};

export default CustomSlider;
