import React from 'react'

const CustomizationComponent = () => {
  const products = [
    {
      id: 1,
      category: "Custom Desktop",
      title: "SATA SSD III 128 GB",
      image: "/assets/images/customDesktop.png",
      specifications: [
        "Interface: SATA III, SATA 3.0 (6gb/s)",
        "Flash type: 3D NAND Flash",
        "Sequential read: up to 550mb/s",
        "Sequential write: up to 500mb/s",
        "Operating system: window XP/vista/7/8/10; Linux; Mac OS X",
        "Size: 128 GB"
      ]
    },
    {
      id: 2,
      category: "Custom Desktop",
      title: "M.2 SSD 128 GB",
      image: "/assets/images/customDesktop.png",
      specifications: [
        "Interface: M.2 2280",
        "Sequential read: Up to 560mb/s",
        "Sequential write: Up to 500mb/s",
        "Operating System: Window XP/7/8/10; Linux; Unix",
        "Size: 128 GB"
      ]
    }
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Header */}
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary2 mb-8 sm:mb-12 text-center lg:text-left">
        Light On The Wallet, Heavy On Customization
      </h1>

      {/* Products Grid */}
      <div className="space-y-12 lg:space-y-16">
        {products.map((product, index) => (
          <div 
            key={product.id}
            className={`flex flex-col gap-8 lg:gap-12 ${
              index % 2 === 0 
                ? 'lg:flex-row' 
                : 'lg:flex-row-reverse'
            }`}
          >
            {/* Product Image */}
            <div className="w-full lg:w-1/2 flex justify-center">
              <div className="bg-black rounded-lg p-6 sm:p-8 lg:p-12 w-full max-w-md lg:max-w-lg">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>

            {/* Product Details */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center">
              <div className="text-gray-400 text-sm sm:text-base mb-2 font-medium">
                {product.category}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-6">
                {product.title}
              </h2>
              
              {/* Specifications List */}
              <ul className="space-y-3 mb-8">
                {product.specifications.map((spec, specIndex) => (
                  <li key={specIndex} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="text-gray-700 text-sm sm:text-base leading-relaxed">
                      {spec}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Read More Button */}
              <button className="bg-primary hover:bg-blue-900 text-white px-6 py-3 rounded-lg font-medium transition-colors w-fit">
                Read More
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CustomizationComponent