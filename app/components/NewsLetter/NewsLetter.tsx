import React from 'react'
import NewsLetterIcon from '~/assets/svgs/NewsLetter.svg'

const NewsLetter = () => {
  return (
    <div className="bg-primary m-10 rounded-md py-6 sm:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
          {/* Left Side - Content */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <h2 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-3 sm:mb-4">
              Subscribe To Our Newsletter
            </h2>
            <p className="text-blue-100 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 max-w-md mx-auto lg:mx-0">
              Stay updated with our latest products, offers, and tech insights delivered straight to your inbox.
            </p>
            
            {/* Email Subscription Form */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto lg:mx-0">
              <input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 rounded-lg border-0 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              />
              <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                Subscribe
              </button>
            </div>
          </div>

          {/* Right Side - Newsletter Image */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img
              src={NewsLetterIcon}
              alt="Newsletter Subscription"
              className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewsLetter