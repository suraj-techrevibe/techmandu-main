import React from 'react'

const OurBussinessComponent = () => {
  const businessStats = [
    {
      number: "300+",
      label: "Service Center"
    },
    {
      number: "430+", 
      label: "Project Delivered"
    },
    {
      number: "85+",
      label: "Team Members"
    },
    {
      number: "99%",
      label: "Customer Satisfaction"
    }
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Header */}
      <h1 className="text-2xl sm:text-3xl font-bold text-primary2 mb-8 sm:mb-12">
        Our Business
      </h1>

      {/* Stats Grid */}
      <div className="grid mx-auto grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        {businessStats.map((stat, index) => (
          <div 
            key={index} 
            className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 text-center shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-3 sm:mb-4">
              {stat.number}
            </div>
            <div className="text-gray-600 text-sm sm:text-base font-medium">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OurBussinessComponent