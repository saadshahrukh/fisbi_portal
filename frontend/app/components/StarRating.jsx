import { AiFillStar } from "react-icons/ai";
import { useState } from "react";
import styles from "@/app/styles/styles";

export const StarRating = ({
    question = "How was your experience?",  // Customizable question text
}) => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);

    return (
        <div className="flex flex-col items-center bg-white p-8 rounded-md">
            <p className={`${styles.paragraph} m-3`}>
                {question} {/* Display customizable question text */}
            </p>
            <div className="flex">
                {[...Array(5)].map((_, index) => {
                    const starValue = index + 1;
                    return (
                        <div
                            key={index}
                            onClick={() => setRating(starValue)}
                            onMouseEnter={() => setHover(starValue)}
                            onMouseLeave={() => setHover(0)}
                            className="cursor-pointer"
                        >
                            <AiFillStar
                                className={`w-10 h-10 ${
                                    starValue <= (hover || rating) ? "text-golden" : "text-gray-400"
                                }`}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
