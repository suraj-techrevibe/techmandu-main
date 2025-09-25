import React from 'react';
import HeroImage from '~/assets/images/Hero_Image.png';

const CarouselComponent1 = () => {
  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-10 md:gap-20 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl lg:rounded-3xl p-4 sm:p-6 md:p-8 lg:p-12 w-full min-h-[400px] sm:min-h-[450px] lg:min-h-[500px] overflow-hidden">
      {/* Left Side: Text Content */}
      <div className="w-full lg:max-w-xl text-center lg:text-left mb-6 sm:mb-8 lg:mb-0 lg:mr-8 xl:mr-12">
        <div className="text-primary mb-2 sm:mb-3 text-xs sm:text-sm font-semibold tracking-wider uppercase">HOT PRODUCT</div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
          Your One-Stop Electronic Market
        </h2>
        <p className="text-gray-700 mb-6 sm:mb-8 text-sm sm:text-base lg:text-lg leading-relaxed px-2 sm:px-0">
          It is your all-in-one destination for the latest gadgets, home appliances, and cutting-edge electronics. From smartphones to smart home devices, we bring you quality, variety, and unbeatable prices.
        </p>
        <button
          className="flex items-center justify-center lg:justify-start gap-2 sm:gap-3 bg-primary hover:bg-indigo-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl text-sm sm:text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 mx-auto lg:mx-0 w-fit"
          onClick={() => console.log('Get Started clicked')}
        >
          Get Started
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 sm:h-5 sm:w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Right Side: Image */}
      <div className="w-full lg:w-auto flex-shrink-0 flex items-center justify-center">
        <img
          src={HeroImage}
          alt="Electronic Market Hero"
          className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl h-auto object-contain transform hover:scale-105 transition-transform duration-500"
        />
      </div>
    </div>
  );
};

export default CarouselComponent1;